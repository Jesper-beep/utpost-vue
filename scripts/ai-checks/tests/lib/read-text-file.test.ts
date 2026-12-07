import { describe, expect, it } from "vitest";
import { readTextFile } from "../../lib/read-text-file.mjs";

const ENV_FILE_PATHS = [".env", "api/.env", "client/.env.local"];

describe("readTextFile", () => {
	it.each(ENV_FILE_PATHS)("vägrar läsa %s", (filePath) => {
		expect(() => readTextFile(filePath)).toThrow("skickas inte");
	});
});
