// Sparar svaret eller felet från ett AI-skript i scripts/ai-checks/logs, med körningens datum och tid i namnet.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const DEFAULT_LOGS_PATH = fileURLToPath(new URL("../logs", import.meta.url));

// Testerna sätter AI_CHECKS_LOGS_PATH, så att deras körningar inte hamnar bland de riktiga loggarna.
const getLogsPath = () => {
	const customPath = process.env.AI_CHECKS_LOGS_PATH;

	if (customPath !== undefined && customPath !== "") {
		return customPath;
	} else {
		return DEFAULT_LOGS_PATH;
	}
};

// Loggen är en bisak: misslyckas den varnar vi, så att ett lyckat svar inte går förlorat.
export const saveLog = (scriptName, text, fileExtension = ".txt") => {
	try {
		const logsPath = getLogsPath();
		mkdirSync(logsPath, { recursive: true });
		// Svensk tid ger 2026-12-07 14:35:02. Kolon byts mot bindestreck, eftersom kolon inte är tillåtna i filnamn på Windows.
		const timestamp = new Date()
			.toLocaleString("sv-SE")
			.replace(" ", "_")
			.replaceAll(":", "-");
		const filePath = join(
			logsPath,
			`${scriptName}_${timestamp}${fileExtension}`,
		);
		writeFileSync(filePath, text);
		console.error(`${scriptName}: sparade loggen i ${filePath}`);
	} catch (error) {
		console.error(`${scriptName}: kunde inte spara loggen: ${error.message}`);
	}
};
