// Granskar en pull request med en språkmodell. Läser en diff och skriver granskningspunkter som text till stdout. Använder https://github.com/jonatanhallenberg/utpost-ai-labb/blob/demo-onsdag-facit/scripts/ai-review.mjs som referens. Användning "npm run ai:review -- <diff-fil>". Varje granskning visas i terminalen och sparas automatiskt i scripts/ai-checks/logs.

import { askClaude, TRUNCATED_ANSWER_NOTE } from "./lib/claude.mjs";
import { formatNumber } from "./lib/format-number.mjs";
import { readSystemPrompt } from "./lib/read-prompt.mjs";
import { readTextFile } from "./lib/read-text-file.mjs";
import { saveLog } from "./lib/save-log.mjs";

const HEADING = "# AI-granskning (förslag)";
// Det motsvarar cirka 20 000 tokens. Större diffar granskas inte, eftersom kvaliteten faller med storleken.
const MAX_DIFF_CHARACTERS = 60_000;

const reviewDiff = async (diff) => {
	const { isTruncated, text } = await askClaude({
		system: readSystemPrompt("review.txt"),
		user: `<diff>\n${diff}\n</diff>\n\nGranska diffen ovan.`,
	});

	if (isTruncated) {
		return `${TRUNCATED_ANSWER_NOTE}\n\n${text}`;
	} else {
		return text;
	}
};

const createReview = async (diff) => {
	if (diff.trim() === "") {
		return "Inga ändringar att granska i den här diffen.";
	}

	if (diff.length > MAX_DIFF_CHARACTERS) {
		return `AI-granskningen hoppades över: diffen är ${formatNumber(diff.length)} tecken (tak ${formatNumber(MAX_DIFF_CHARACTERS)}). Dela upp PR:en.`;
	}

	return await reviewDiff(diff);
};

// AI-steget får aldrig göra en pull request röd, så ett fel skrivs som kommentar och statuskoden förblir 0.
const reviewDiffFile = async (diffPath) => {
	let body;

	try {
		body = await createReview(readTextFile(diffPath));
	} catch (error) {
		console.error(`ai-review: ${error.message}`);
		body = `AI-granskningen kunde inte köras: ${error.message}`;
	}

	const output = `${HEADING}\n\n${body}`;
	saveLog("ai-review", output, ".md");
	console.log(output);
};

const diffPath = process.argv[2];

if (diffPath === undefined) {
	console.error("ai-review: Användning: npm run ai:review -- <diff-fil>");
	process.exitCode = 1;
} else {
	await reviewDiffFile(diffPath);
}
