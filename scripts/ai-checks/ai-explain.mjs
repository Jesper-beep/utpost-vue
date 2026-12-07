// Förklarar varför en körning blev röd. Ger loggen från en körning (workflow run) till en språkmodell och skriver förklaringen till stdout (standard out). Använder https://github.com/jonatanhallenberg/utpost-ai-labb/blob/demo-onsdag-facit/scripts/ai-explain.mjs som referens. Användning "npm run ai:explain -- <loggfil>". Varje förklaring visas i terminalen och sparas automatiskt i scripts/ai-checks/logs.

import { askClaude, TRUNCATED_ANSWER_NOTE } from "./lib/claude.mjs";
import { formatNumber } from "./lib/format-number.mjs";
import { readSystemPrompt } from "./lib/read-prompt.mjs";
import { readTextFile } from "./lib/read-text-file.mjs";
import { saveLog } from "./lib/save-log.mjs";

const MAX_LOG_CHARACTERS = 60_000;

const explainLog = async (logPath) => {
	const fullLog = readTextFile(logPath);

	if (fullLog.trim() === "") {
		throw new Error("Loggfilen är tom. Blev körningen verkligen röd?");
	}

	const logTail = fullLog.slice(-MAX_LOG_CHARACTERS);
	console.error(
		"ai-explain: skickar loggen till Anthropic. Kör aldrig skriptet på en logg med lösenord eller nycklar.",
	);
	const { isTruncated, text } = await askClaude({
		system: readSystemPrompt("explain.txt"),
		user: `<logg>\n${logTail}\n</logg>\n\nLoggen ovan kommer från den misslyckade körningen. Förklara varför den blev röd.`,
	});
	const sections = [text];

	if (isTruncated) {
		sections.push(TRUNCATED_ANSWER_NOTE);
	}

	if (fullLog.length > MAX_LOG_CHARACTERS) {
		sections.push(
			`Loggen var ${formatNumber(fullLog.length)} tecken. Bara de sista ${formatNumber(MAX_LOG_CHARACTERS)} skickades.`,
		);
	}

	return sections.join("\n\n");
};

const explainLogFile = async (logPath) => {
	try {
		const explanation = await explainLog(logPath);
		saveLog("ai-explain", explanation);
		console.log(explanation);
	} catch (error) {
		const message = `ai-explain: ${error.message}`;
		saveLog("ai-explain", message);
		console.error(message);
		process.exitCode = 1;
	}
};

const logPath = process.argv[2];

if (logPath === undefined) {
	console.error("ai-explain: Användning: npm run ai:explain -- <loggfil>");
	process.exitCode = 1;
} else {
	await explainLogFile(logPath);
}
