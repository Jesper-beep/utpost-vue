import { describe, expect, it } from "vitest";
import { createImportPath } from "../../lib/create-import-path.mjs";

describe("createImportPath", () => {
	it("går upp från tests till src när testfilen ligger i en egen mapp", () => {
		expect(
			createImportPath(
				"client/src/lib/redirect.ts",
				"client/tests/lib/redirect.ai.test.ts",
			),
		).toBe("../../src/lib/redirect.js");
	});

	it("börjar med ./ när testfilen ligger i samma mapp som källfilen", () => {
		expect(
			createImportPath(
				"client/src/lib/redirect.ts",
				"client/src/lib/redirect.ai.test.ts",
			),
		).toBe("./redirect.js");
	});

	it("slutar på .js även när källfilen är en .js-fil", () => {
		expect(
			createImportPath(
				"api/src/lib/token.js",
				"api/tests/lib/token.ai.test.ts",
			),
		).toBe("../../src/lib/token.js");
	});

	it("behåller .vue i slutet när källfilen är en komponent", () => {
		expect(
			createImportPath(
				"client/src/components/BaseButton.vue",
				"client/tests/components/BaseButton.ai.test.ts",
			),
		).toBe("../../src/components/BaseButton.vue");
	});
});
