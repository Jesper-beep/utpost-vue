import { describe, expect, it } from "vitest";
import { readPrompt } from "../../lib/read-prompt.mjs";

const PROMPT_NAMES = [
	"review.txt",
	"explain.txt",
	"test.txt",
	"vue.txt",
	"response-style.txt",
	"project-context.txt",
];
const IMPORT_PATH = "../../src/lib/redirect.js";

describe("readPrompt", () => {
	it.each(PROMPT_NAMES)("läser %s och prompten är inte tom", (name) => {
		const prompt = readPrompt(name, { importPath: IMPORT_PATH });

		expect(prompt.length).toBeGreaterThan(0);
	});

	it("fyller i importPath i test.txt", () => {
		const prompt = readPrompt("test.txt", { importPath: IMPORT_PATH });

		expect(prompt).toContain(`från '${IMPORT_PATH}'`);
		expect(prompt).not.toContain("{{");
	});

	it("kastar ett fel när en platshållare saknar värde", () => {
		expect(() => readPrompt("test.txt")).toThrow("{{importPath}}");
	});

	it("sätter in ett värde med $ som det är", () => {
		const prompt = readPrompt("test.txt", {
			importPath: "client/src/lib/$types.js",
		});

		expect(prompt).toContain("'client/src/lib/$types.js'");
	});

	it("slutar inte med radbrytning", () => {
		expect(readPrompt("vue.txt").endsWith("\n")).toBe(false);
	});
});
