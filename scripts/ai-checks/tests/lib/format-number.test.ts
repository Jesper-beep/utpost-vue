import { describe, expect, it } from "vitest";
import { formatNumber } from "../../lib/format-number.mjs";

describe("formatNumber", () => {
	it("skiljer tusentalen med ett vanligt mellanslag", () => {
		expect(formatNumber(60_000)).toBe("60 000");
		expect(formatNumber(1_000_000)).toBe("1 000 000");
	});

	it("lämnar tal under tusen som de är", () => {
		expect(formatNumber(999)).toBe("999");
	});
});
