// Granskar en pull request med en språkmodell. Läser en diff och skriver granskningspunkter som text till stdout. Använder https://github.com/jonatanhallenberg/utpost-ai-labb/blob/demo-onsdag-facit/scripts/ai-review.mjs som referens. Användning "npm run ai:review -- <diff-fil>". Varje granskning visas i terminalen och sparas automatiskt i scripts/ai-checks/logs.

import { askClaude, TRUNCATED_ANSWER_NOTE } from "./lib/claude.mjs";
import { readPrompt } from "./lib/read-prompt.mjs";
import { readTextFile } from "./lib/read-text-file.mjs";
import { saveLog } from "./lib/save-log.mjs";

// Det motsvarar cirka 15 000 tokens. Större diffar kortas, och kommentaren säger det.
const MAX_DIFF_CHARACTERS = 60_000;

const createUserMessage = (fullDiff) => {
	const diff = fullDiff.slice(0, MAX_DIFF_CHARACTERS);
	const message = `Granska den här diffen:\n\n<diff>\n${diff}\n</diff>`;

	if (fullDiff.length > MAX_DIFF_CHARACTERS) {
		return `${message}\n\nDiffen är avkortad efter ${MAX_DIFF_CHARACTERS} tecken och slutet saknas. Rapportera inte kod som ser ofullständig ut i slutet av diffen.`;
	} else {
		return message;
	}
};

const reviewDiff = async (fullDiff) => {
	const { isTruncated, text } = await askClaude({
		system: ["project-context.txt", "review.txt", "response-style.txt"]
			.map((name) => readPrompt(name))
			.join("\n\n"),
		user: createUserMessage(fullDiff),
	});
	const sections = [text];

	if (isTruncated) {
		sections.push(TRUNCATED_ANSWER_NOTE);
	}

	if (fullDiff.length > MAX_DIFF_CHARACTERS) {
		sections.push(
			`Diffen var ${fullDiff.length.toLocaleString("sv-SE")} tecken. Bara de första ${MAX_DIFF_CHARACTERS.toLocaleString("sv-SE")} granskades.`,
		);
	}

	return sections.join("\n\n");
};

// AI-steget får aldrig göra en pull request röd, så ett fel skrivs som kommentar och statuskoden förblir 0.
const reviewDiffFile = async (diffPath) => {
	let output;

	try {
		const fullDiff = readTextFile(diffPath);

		if (fullDiff.trim() === "") {
			output = "Inga ändringar att granska i den här diffen.";
		} else {
			output = await reviewDiff(fullDiff);
		}
	} catch (error) {
		console.error(`ai-review: ${error.message}`);
		output = `AI-granskningen kunde inte köras: ${error.message}`;
	}

	saveLog("ai-review", output);
	console.log(output);
};

const diffPath = process.argv[2];

if (diffPath === undefined) {
	console.error("ai-review: Användning: npm run ai:review -- <diff-fil>");
	process.exitCode = 1;
} else {
	await reviewDiffFile(diffPath);
}
