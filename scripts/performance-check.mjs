// Mäter prestandan med Lighthouse CI, lokalt och i pipelinen. Starta först webbplatsen med npm run docker:up. Använder https://github.com/jonatanhallenberg/utpost-perf-labb/blob/main/scripts/perf.mjs som referens.

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { setTimeout as sleep } from "node:timers/promises";

const requireModule = createRequire(import.meta.url);
const LHCI_CLI_PATH = requireModule.resolve("@lhci/cli/src/cli.js");
const BASE_URL = "http://localhost:3001";
const HEALTH_ATTEMPTS = 30;
const HEALTH_DELAY_MILLISECONDS = 2000;
const BRAVE_PATH_MACOS =
	"/Applications/Brave Browser.app/Contents/MacOS/Brave Browser";
const MANIFEST_PATH = ".lighthouseci/manifest.json";
const ASSERTION_RESULTS_PATH = ".lighthouseci/assertion-results.json";
const SCORE_COLUMNS = [
	{ key: "performance", title: "Prestanda" },
	{ key: "accessibility", title: "Tillgänglighet" },
	{ key: "best-practices", title: "Bästa praxis" },
	{ key: "seo", title: "SEO" },
];
const PAGE_COLUMN_TITLE = "Sida";
const RESOURCE_COLUMNS = [
	{ resourceType: "document", title: "Dokument" },
	{ resourceType: "script", title: "JavaScript" },
	{ resourceType: "stylesheet", title: "Stilmallar" },
	{ resourceType: "image", title: "Bilder" },
	{ resourceType: "media", title: "Media" },
	{ resourceType: "font", title: "Typsnitt" },
	{ resourceType: "third-party", title: "Tredje part" },
	{ resourceType: "other", title: "Övrigt" },
];
const REQUEST_COLUMN_TITLE = "Anrop";
const TOTAL_COLUMN_TITLE = "Totalt";
const BYTES_PER_KILOBYTE = 1000;
const CI_CHROME_FLAGS = "--headless=new --no-sandbox";
const DETAIL_PAGES_QUERY =
	"{ popularGuides(limit: 1) { slug } tours(limit: 1) { id } }";

const isApiHealthy = async () => {
	try {
		const response = await fetch(`${BASE_URL}/api/health`);
		return response.ok;
	} catch {
		return false;
	}
};

const waitForApi = async () => {
	for (let attempt = 1; attempt <= HEALTH_ATTEMPTS; attempt++) {
		if (await isApiHealthy()) {
			return;
		}

		console.log(
			`performance-check: väntar på API:et, försök ${attempt} av ${HEALTH_ATTEMPTS}`,
		);
		await sleep(HEALTH_DELAY_MILLISECONDS);
	}

	throw new Error(
		`API:et svarade inte på /api/health efter ${(HEALTH_ATTEMPTS * HEALTH_DELAY_MILLISECONDS) / 1000} sekunder. Kör 'docker compose ps' och 'docker compose logs api' för att se varför (till exempel att port 3001 redan används eller att JWT_SECRET saknas).`,
	);
};

const fetchDetailPageKeys = async () => {
	const response = await fetch(`${BASE_URL}/graphql`, {
		body: JSON.stringify({ query: DETAIL_PAGES_QUERY }),
		headers: { "Content-Type": "application/json" },
		method: "POST",
	});

	if (!response.ok) {
		throw new Error(`GraphQL svarade med statuskod ${response.status}`);
	}

	const { data, errors } = await response.json();

	if (data === null || data === undefined) {
		let reason = "okänt fel";
		if (errors !== undefined && errors.length > 0) {
			reason = errors[0].message;
		}
		throw new Error(
			`GraphQL svarade utan data: ${reason}. Det beror oftast på att databasen inte går att nå eller att API:et stött på ett fel. Kör 'docker compose logs api' för mer information.`,
		);
	}

	const [guide] = data.popularGuides;
	const [tour] = data.tours;

	if (guide === undefined || tour === undefined) {
		throw new Error(
			"Hittade ingen publicerad guide eller tur. Är databasen seedad?",
		);
	}

	return { guideSlug: guide.slug, tourId: tour.id };
};

// På macOS används Brave som standard om CHROME_PATH inte är satt. På andra plattformar låter vi Lighthouse automatiskt hitta Chrome, precis som i pipelinen.

const createLighthouseEnvironment = () => {
	if (process.env.CHROME_PATH !== undefined) {
		return process.env;
	}

	if (process.platform !== "darwin") {
		return process.env;
	}

	if (!existsSync(BRAVE_PATH_MACOS)) {
		return null;
	}

	return { ...process.env, CHROME_PATH: BRAVE_PATH_MACOS };
};

const runLighthouse = (urls, environment, isOutputHidden) => {
	const urlArguments = urls.map((url) => `--collect.url=${url}`);

	const chromeFlagArguments = [];
	if (process.env.CI === "true") {
		chromeFlagArguments.push(
			`--collect.settings.chromeFlags=${CI_CHROME_FLAGS}`,
		);
	}

	let stdio;
	if (isOutputHidden) {
		console.log(
			`performance-check: mäter ${urls.length} sidor, det kommer ta några minuter, vänligen vänta!`,
		);
		stdio = "pipe";
	} else {
		stdio = "inherit";
	}

	const result = spawnSync(
		process.execPath,
		[LHCI_CLI_PATH, "autorun", ...urlArguments, ...chromeFlagArguments],
		{ encoding: "utf8", env: environment, stdio },
	);

	if (result.error) {
		console.error(
			`performance-check: Ett oväntat fel har inträffat: ${result.error.message}. Testa att köra 'npm ci' igen`,
		);
		return 1;
	}

	if (isOutputHidden && result.status !== 0) {
		process.stdout.write(result.stdout);
		process.stderr.write(result.stderr);
	}

	if (result.status === null) {
		console.error(`performance-check: avbröts av signal ${result.signal}`);
		return 1;
	} else {
		return result.status;
	}
};

const readJsonIfExists = (filePath) => {
	if (!existsSync(filePath)) {
		return [];
	}

	return JSON.parse(readFileSync(filePath, "utf8"));
};

const findResourceItem = (resourceSummary, resourceType) => {
	const item = resourceSummary.find(
		(entry) => entry.resourceType === resourceType,
	);

	if (item === undefined) {
		return { requestCount: 0, transferSize: 0 };
	} else {
		return item;
	}
};

const formatKilobytes = (resourceItem) => {
	if (resourceItem.requestCount === 0) {
		return "-";
	} else {
		return `${Math.round(resourceItem.transferSize / BYTES_PER_KILOBYTE)} kB`;
	}
};

const formatTable = (titles, rows) => {
	const widths = titles.map((title, column) =>
		Math.max(title.length, ...rows.map((row) => row[column].length)),
	);
	const formatRow = (cells) =>
		cells
			.map((cell, column) => {
				if (column === 0) {
					return cell.padEnd(widths[column]);
				} else {
					return cell.padStart(widths[column]);
				}
			})
			.join("  ");

	return [formatRow(titles), ...rows.map(formatRow)].join("\n");
};

const printScoreTable = (runs) => {
	const titles = [
		PAGE_COLUMN_TITLE,
		...SCORE_COLUMNS.map((column) => column.title),
	];
	const rows = runs.map((run) => [
		new URL(run.url).pathname,
		...SCORE_COLUMNS.map((column) =>
			String(Math.round(run.summary[column.key] * 100)),
		),
	]);

	console.log(formatTable(titles, rows));
};

const printResourceTable = (runs) => {
	const titles = [
		PAGE_COLUMN_TITLE,
		...RESOURCE_COLUMNS.map((column) => column.title),
		REQUEST_COLUMN_TITLE,
		TOTAL_COLUMN_TITLE,
	];
	const rows = runs.map((run) => {
		const report = JSON.parse(readFileSync(run.jsonPath, "utf8"));
		const resourceSummary = report.audits["resource-summary"].details.items;
		const sizes = RESOURCE_COLUMNS.map((column) =>
			formatKilobytes(findResourceItem(resourceSummary, column.resourceType)),
		);
		const total = findResourceItem(resourceSummary, "total");

		return [
			new URL(run.url).pathname,
			...sizes,
			String(total.requestCount),
			formatKilobytes(total),
		];
	});

	console.log(formatTable(titles, rows));
};

const printSummaryTables = (runs) => {
	if (runs.length === 0) {
		return;
	}

	printScoreTable(runs);
	console.log("");
	printResourceTable(runs);
	console.log("");
};

const describeWarnings = (count) => {
	if (count === 1) {
		return "1 varning";
	} else {
		return `${count} varningar`;
	}
};

const countByLevel = (assertionResults, level) =>
	assertionResults.filter((result) => result.level === level).length;

const printVerdict = (status, assertionResults) => {
	const errorCount = countByLevel(assertionResults, "error");
	const warningCount = countByLevel(assertionResults, "warn");

	if (status === 0 && warningCount === 0) {
		console.log("performance-check: godkänd");
		return;
	}

	if (status === 0) {
		console.log(
			`performance-check: godkänd med ${describeWarnings(warningCount)}`,
		);
		return;
	}

	if (errorCount === 0) {
		console.log(
			`performance-check: misslyckades, statuskod ${status}. Se loggarna ovan för detaljer.`,
		);
		return;
	}

	console.log(
		`performance-check: misslyckades, ${errorCount} fel och ${describeWarnings(warningCount)}`,
	);
};

const isOutputHidden = process.argv.includes("--quiet");
const lighthouseEnvironment = createLighthouseEnvironment();

if (lighthouseEnvironment === null) {
	console.error(
		"performance-check: Brave hittades inte. Byt till Chrome/Edge om du inte använder Brave genom att sätta CHROME_PATH till webbläsarens sökväg.",
	);
	process.exit(1);
}

rmSync(MANIFEST_PATH, { force: true });
rmSync(ASSERTION_RESULTS_PATH, { force: true });

let status;
let assertionResults = [];

try {
	await waitForApi();
	const { guideSlug, tourId } = await fetchDetailPageKeys();
	const paths = [
		"/",
		"/guider",
		`/guider/${guideSlug}`,
		"/turer",
		`/turer/${tourId}`,
		"/logga-in",
		"/skapa-konto",
	];

	status = runLighthouse(
		paths.map((path) => `${BASE_URL}${path}`),
		lighthouseEnvironment,
		isOutputHidden,
	);
} catch (error) {
	console.error(`performance-check: ${error.message}`);
	status = 1;
}

try {
	assertionResults = readJsonIfExists(ASSERTION_RESULTS_PATH);
	const representativeRuns = readJsonIfExists(MANIFEST_PATH).filter(
		(run) => run.isRepresentativeRun,
	);
	printSummaryTables(representativeRuns);
} catch (error) {
	console.error(
		`performance-check: Kunde inte läsa in rapporterna: ${error.message}`,
	);
	status = 1;
}

printVerdict(status, assertionResults);
process.exit(status);
