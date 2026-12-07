import { describe, expect, it } from "vitest";
import {
	readPrompt,
	readSystemPrompt,
	readTaggedPrompt,
} from "../../lib/read-prompt.mjs";

const PROMPT_NAMES = [
	"review.txt",
	"explain.txt",
	"test.txt",
	"vue.txt",
	"response-style.txt",
	"project-context.txt",
	"role.txt",
];
const IMPORT_PATH = "../../src/lib/redirect.js";
const PLACEHOLDER_VALUES = {
	importPath: IMPORT_PATH,
	suspenseImportPath: "../helpers/render-with-suspense.js",
};

describe("readPrompt", () => {
	it.each(PROMPT_NAMES)("läser %s och prompten är inte tom", (name) => {
		const prompt = readPrompt(name, PLACEHOLDER_VALUES);

		expect(prompt.length).toBeGreaterThan(0);
	});

	it("fyller i importPath i test.txt", () => {
		const prompt = readPrompt("test.txt", { importPath: IMPORT_PATH });

		expect(prompt).toContain(`från "${IMPORT_PATH}"`);
		expect(prompt).not.toContain("{{");
	});

	it("kastar ett fel när en platshållare saknar värde", () => {
		expect(() => readPrompt("test.txt")).toThrow("{{importPath}}");
	});

	it("sätter in ett värde med $ som det är", () => {
		const prompt = readPrompt("test.txt", {
			importPath: "client/src/lib/$types.js",
		});

		expect(prompt).toContain('"client/src/lib/$types.js"');
	});

	it("slutar inte med radbrytning", () => {
		expect(readPrompt("role.txt").endsWith("\n")).toBe(false);
	});
});

describe("readTaggedPrompt", () => {
	it("lägger prompten mellan en start- och en sluttagg", () => {
		const prompt = readTaggedPrompt("roll", "role.txt");

		expect(prompt).toBe(`<roll>\n${readPrompt("role.txt")}\n</roll>`);
	});

	it("fyller i platshållarna i prompten", () => {
		const prompt = readTaggedPrompt("uppgift", "test.txt", {
			importPath: IMPORT_PATH,
		});

		expect(prompt).toContain(`från "${IMPORT_PATH}"`);
	});
});

describe("readSystemPrompt", () => {
	it("sätter ihop roll, projektkontext, uppgift och svarsstil i den ordningen", () => {
		const prompt = readSystemPrompt("review.txt");

		expect(prompt).toBe(
			[
				readTaggedPrompt("roll", "role.txt"),
				readTaggedPrompt("projektkontext", "project-context.txt"),
				readTaggedPrompt("uppgift", "review.txt"),
				readTaggedPrompt("svarsstil", "response-style.txt"),
			].join("\n\n"),
		);
	});
});
