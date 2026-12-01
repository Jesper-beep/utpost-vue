import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { z } from "zod";
import { callApi, startTestServer, stopTestServer } from "../helpers/api.ts";

beforeAll(startTestServer);
afterAll(stopTestServer);

const DEPTH_ERROR = "maximum operation depth";

const graphqlResponseSchema = z.object({
	errors: z.array(z.object({ message: z.string() })).optional(),
});

const readErrorMessages = async (query: string): Promise<string[]> => {
	const response = await callApi("/graphql", {
		body: { query },
		method: "POST",
	});
	const { errors } = graphqlResponseSchema.parse(await response.json());
	if (errors === undefined) {
		return [];
	}
	return errors.map((error) => error.message);
};

describe("Djupgränsen i GraphQL", () => {
	it("den djupaste frågan som schemat tillåter avvisas inte", async () => {
		const messages = await readErrorMessages(
			"{ tours(limit: 1) { guide { notices { body { runs { text } } } } } }",
		);
		expect(messages.some((message) => message.includes(DEPTH_ERROR))).toBe(
			false,
		);
	});

	it("en introspektionsfråga avvisas inte, hur djup den än är", async () => {
		const messages = await readErrorMessages(
			"{ __schema { types { fields { type { ofType { ofType { ofType { name } } } } } } } }",
		);
		expect(messages.some((message) => message.includes(DEPTH_ERROR))).toBe(
			false,
		);
	});
});
