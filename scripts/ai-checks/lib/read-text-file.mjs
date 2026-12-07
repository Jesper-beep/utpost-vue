// Läser en textfil och säger på svenska vad du ska göra om den inte finns. Vägrar läsa .env-filer, eftersom innehållet skickas till språkmodellen.

import { readFileSync } from "node:fs";
import { basename } from "node:path";

export const readTextFile = (filePath) => {
	if (basename(filePath).startsWith(".env")) {
		throw new Error(
			`Filen ${filePath} kan innehålla lösenord och nycklar, så den skickas inte till språkmodellen.`,
		);
	}

	try {
		return readFileSync(filePath, "utf8");
	} catch (error) {
		if (error.code === "ENOENT") {
			throw new Error(
				`Hittade inte filen ${filePath}. Kontrollera sökvägen och att filen finns.`,
				{ cause: error },
			);
		} else {
			throw error;
		}
	}
};
