// Läser en prompt från mappen prompts och fyller i platshållare som {{importPath}}.

import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { readTextFile } from "./read-text-file.mjs";

const PROMPTS_PATH = fileURLToPath(new URL("../prompts", import.meta.url));
const PLACEHOLDER_PATTERN = /\{\{\w+\}\}/;

// Texten sätts in som den är, så ett $ i ett värde tolkas inte som ett ersättningsmönster.
export const readPrompt = (name, values = {}) => {
	let prompt = readTextFile(join(PROMPTS_PATH, name)).trimEnd();

	for (const [key, value] of Object.entries(values)) {
		prompt = prompt.replaceAll(`{{${key}}}`, () => value);
	}

	const leftover = prompt.match(PLACEHOLDER_PATTERN);
	if (leftover !== null) {
		throw new Error(
			`Prompten ${name} har en platshållare utan värde: ${leftover[0]}. Lägg till värdet i anropet till readPrompt, eller ta bort platshållaren ur prompts/${name}.`,
		);
	}

	return prompt;
};
