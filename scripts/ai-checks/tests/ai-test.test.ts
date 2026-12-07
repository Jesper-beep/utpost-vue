import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const SCRIPT_PATH = join(import.meta.dirname, "..", "ai-test.mjs");

describe("ai-test", () => {
	let workFolder = "";

	// En tom API-nyckel gör att skriptet avbryter innan något anrop skickas.
	const runTest = (...scriptArguments: string[]) => {
		return spawnSync(process.execPath, [SCRIPT_PATH, ...scriptArguments], {
			encoding: "utf8",
			env: {
				...process.env,
				AI_CHECKS_LOGS_PATH: join(workFolder, "logs"),
				ANTHROPIC_API_KEY: "",
			},
		});
	};

	beforeAll(() => {
		workFolder = mkdtempSync(join(tmpdir(), "ai-test-"));
	});

	afterAll(() => {
		rmSync(workFolder, { force: true, recursive: true });
	});

	it("skriver inte över en testfil som redan finns", () => {
		const sourcePath = join(workFolder, "value.ts");
		const destinationPath = join(workFolder, "value.test.ts");
		writeFileSync(sourcePath, "export const value = 1;\n");
		writeFileSync(destinationPath, "// handskrivna tester\n");

		const result = runTest(sourcePath, destinationPath);

		expect(result.status).toBe(1);
		expect(result.stderr).toContain("Testfilen finns redan");
		expect(readFileSync(destinationPath, "utf8")).toBe(
			"// handskrivna tester\n",
		);
	});
});
