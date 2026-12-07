import { spawnSync } from "node:child_process";
import {
	mkdtempSync,
	readdirSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const SCRIPT_PATH = join(import.meta.dirname, "..", "ai-review.mjs");

describe("ai-review", () => {
	let workFolder = "";
	let logsPath = "";

	// En tom API-nyckel gör att skriptet avbryter innan något anrop skickas.
	const runReview = (...scriptArguments: string[]) => {
		return spawnSync(process.execPath, [SCRIPT_PATH, ...scriptArguments], {
			encoding: "utf8",
			env: {
				...process.env,
				AI_CHECKS_LOGS_PATH: logsPath,
				ANTHROPIC_API_KEY: "",
			},
		});
	};

	beforeAll(() => {
		workFolder = mkdtempSync(join(tmpdir(), "ai-review-"));
		logsPath = join(workFolder, "logs");
	});

	afterAll(() => {
		rmSync(workFolder, { force: true, recursive: true });
	});

	it("avslutar med statuskod 0, skriver felet som kommentar och sparar det i loggen när API-nyckeln saknas", () => {
		const diffPath = join(workFolder, "diff.patch");
		writeFileSync(diffPath, "diff --git a/a.ts b/a.ts\n+const value = 1;\n");

		const result = runReview(diffPath);
		const logTexts = readdirSync(logsPath).map((name) =>
			readFileSync(join(logsPath, name), "utf8"),
		);

		expect(result.status).toBe(0);
		expect(result.stdout).toContain("kunde inte köras");
		expect(result.stdout).toContain("ANTHROPIC_API_KEY");
		expect(logTexts.join("\n")).toContain("ANTHROPIC_API_KEY");
	});

	it("avslutar med statuskod 0 när diff-filen saknas", () => {
		const result = runReview(join(workFolder, "finns-inte.patch"));

		expect(result.status).toBe(0);
		expect(result.stdout).toContain("kunde inte köras");
		expect(result.stdout).toContain("Hittade inte filen");
	});

	it("avslutar med statuskod 0 och anropar inte modellen när diffen är tom", () => {
		const diffPath = join(workFolder, "tom.patch");
		writeFileSync(diffPath, "\n");

		const result = runReview(diffPath);

		expect(result.status).toBe(0);
		expect(result.stdout).toContain("Inga ändringar att granska");
	});

	it("avslutar med statuskod 1 och visar användningen när argumentet saknas", () => {
		const result = runReview();

		expect(result.status).toBe(1);
		expect(result.stderr).toContain("Användning");
	});
});
