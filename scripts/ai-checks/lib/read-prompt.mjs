// Läser en prompt från mappen prompts och fyller i platshållare som {{importPath}}.

import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { readTextFile } from "./read-text-file.mjs";

const PROMPTS_PATH = fileURLToPath(new URL("../prompts", import.meta.url));
const PLACEHOLDER_PATTERN = /\{\{\w+\}\}/;

// Texten sätts in som den är, så ett $ i ett värde tolkas inte som ett ersättningsmönster.
export const readPrompt = (name, values = {}) => {
	let prompt = readTextFile(join(PROMPTS_PATH, name)).trimEnd();

	for (const [placeholder, value] of Object.entries(values)) {
		prompt = prompt.replaceAll(`{{${placeholder}}}`, () => value);
	}

	const leftover = prompt.match(PLACEHOLDER_PATTERN);
	if (leftover !== null) {
		throw new Error(
			`Prompten ${name} har en platshållare utan värde: ${leftover[0]}. Lägg till värdet i anropet till readPrompt, eller ta bort platshållaren ur prompts/${name}.`,
		);
	}

	return prompt;
};

// Taggen skiljer promptens delar åt, så att modellen ser var varje del börjar och slutar.
export const readTaggedPrompt = (tagName, name, values = {}) => {
	return `<${tagName}>\n${readPrompt(name, values)}\n</${tagName}>`;
};

export const readSystemPrompt = (taskName) => {
	return [
		readTaggedPrompt("roll", "role.txt"),
		readTaggedPrompt("projektkontext", "project-context.txt"),
		readTaggedPrompt("uppgift", taskName),
		readTaggedPrompt("svarsstil", "response-style.txt"),
	].join("\n\n");
};
