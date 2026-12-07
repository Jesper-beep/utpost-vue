// Testgenerering: ber en språkmodell skriva Vitest-tester för en fil och skriver testfilen dit du anger. Använder https://github.com/jonatanhallenberg/utpost-ai-labb/blob/demo-onsdag-facit/scripts/ai-test.mjs som referens. Användning "npm run ai:test -- <källfil> <testfil> [<specfil>]", där en specfil (.md eller .txt) beskriver vad koden ska göra och då styr testerna i stället för koden - exempelvis `npm run ai:test -- client/src/lib/authentication-validation.{js,ts,vue} client/tests/lib/authentication-validation.ai.test.ts`

import { existsSync, writeFileSync } from "node:fs";
import { dirname, extname } from "node:path";
import { askClaude, TRUNCATED_ANSWER_NOTE } from "./lib/claude.mjs";
import { createImportPath } from "./lib/create-import-path.mjs";
import { readTaggedPrompt } from "./lib/read-prompt.mjs";
import { readTextFile } from "./lib/read-text-file.mjs";
import { saveLog } from "./lib/save-log.mjs";

const SOURCE_EXTENSIONS = [".js", ".ts", ".vue"];
const SPECIFICATION_EXTENSIONS = [".md", ".txt"];
const DESTINATION_SUFFIX = ".test.ts";
// Sökvägen utgår från repots rot, där npm run kör skriptet.
const SUSPENSE_HELPER_PATH = "client/tests/helpers/render-with-suspense.ts";

const createSystemPrompt = (sourcePath, destinationPath) => {
	const testPrompt = readTaggedPrompt("uppgift", "test.txt", {
		importPath: createImportPath(sourcePath, destinationPath),
	});

	if (extname(sourcePath) === ".vue") {
		const vuePrompt = readTaggedPrompt("vue", "vue.txt", {
			suspenseImportPath: createImportPath(
				SUSPENSE_HELPER_PATH,
				destinationPath,
			),
		});
		return `${testPrompt}\n\n${vuePrompt}`;
	} else {
		return testPrompt;
	}
};

const createUserMessage = (sourcePath, source, specification) => {
	const sourceSection = `<kod>\n${source}\n</kod>`;

	if (specification === null) {
		return `${sourceSection}\n\nSkriv tester för filen ${sourcePath} ovan.`;
	} else {
		return `<spec>\n${specification}\n</spec>\n\n${sourceSection}\n\nSkriv tester för filen ${sourcePath} ovan, utifrån specifikationen.`;
	}
};

const removeCodeFence = (text) => {
	return text.replace(/^```[a-z]*\n/, "").replace(/\n```\s*$/, "");
};

const formatExtensions = (extensions) => {
	return new Intl.ListFormat("sv", { type: "disjunction" }).format(extensions);
};

const validatePaths = (sourcePath, destinationPath, specificationPath) => {
	if (!SOURCE_EXTENSIONS.includes(extname(sourcePath))) {
		throw new Error(
			`Källfilen måste sluta på ${formatExtensions(SOURCE_EXTENSIONS)}.`,
		);
	}

	if (
		specificationPath !== undefined &&
		!SPECIFICATION_EXTENSIONS.includes(extname(specificationPath))
	) {
		throw new Error(
			`Specifikationen måste sluta på ${formatExtensions(SPECIFICATION_EXTENSIONS)}, eftersom innehållet skickas till språkmodellen.`,
		);
	}

	if (!destinationPath.endsWith(DESTINATION_SUFFIX)) {
		throw new Error(`Testfilen måste sluta på ${DESTINATION_SUFFIX}.`);
	}

	if (existsSync(destinationPath)) {
		throw new Error(
			`Testfilen finns redan: ${destinationPath}. Välj ett annat namn, till exempel med .ai.test.ts i slutet.`,
		);
	}

	const folderPath = dirname(destinationPath);
	if (!existsSync(folderPath)) {
		throw new Error(
			`Mappen för testfilen finns inte: ${folderPath}. Skapa den med: mkdir -p ${folderPath}`,
		);
	}
};

const generateTests = async (
	sourcePath,
	destinationPath,
	specificationPath,
) => {
	const source = readTextFile(sourcePath);

	let specification = null;
	if (specificationPath !== undefined) {
		specification = readTextFile(specificationPath);
	}

	const { isTruncated, text } = await askClaude({
		system: createSystemPrompt(sourcePath, destinationPath),
		user: createUserMessage(sourcePath, source, specification),
	});

	if (isTruncated) {
		throw new Error(
			`${TRUNCATED_ANSWER_NOTE} Testfilen skrevs inte. Kör igen, eller testa en mindre fil.`,
		);
	}

	return removeCodeFence(text);
};

const generateTestFile = async (
	sourcePath,
	destinationPath,
	specificationPath,
) => {
	try {
		validatePaths(sourcePath, destinationPath, specificationPath);

		const tests = await generateTests(
			sourcePath,
			destinationPath,
			specificationPath,
		);
		writeFileSync(destinationPath, `${tests}\n`);
		saveLog("ai-test", tests);
		console.log(
			`ai-test: skrev testerna till ${destinationPath}. Läs igenom dem innan du kör dem, eftersom koden kommer från en språkmodell.`,
		);
	} catch (error) {
		const message = `ai-test: ${error.message}`;
		saveLog("ai-test", message);
		console.error(message);
		process.exitCode = 1;
	}
};

const [sourcePath, destinationPath, specificationPath] = process.argv.slice(2);

if (sourcePath === undefined || destinationPath === undefined) {
	console.error(
		"ai-test: Användning: npm run ai:test -- <källfil> <testfil> [<specfil>]",
	);
	process.exitCode = 1;
} else {
	await generateTestFile(sourcePath, destinationPath, specificationPath);
}
