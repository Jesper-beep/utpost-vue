import { AUTHENTICATION_MESSAGES } from "@utpost/shared";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { app } from "../../src/app.ts";
import { config } from "../../src/config/env.ts";
import {
	callApi,
	errorSchema,
	getBaseUrl,
	readJson,
	startTestServer,
	stopTestServer,
} from "../helpers/api.ts";

const MAX_ATTEMPTS = 10;
const GRAPHQL_MAX_CALLS = 100;
const wasRateLimitEnabled = config.isRateLimitEnabled;

// Hastighetsbegränsningen är avstängd i testmiljön, så den slås på här. Den läser inställningen vid varje anrop.
beforeAll(async () => {
	config.isRateLimitEnabled = true;
	await startTestServer();
});

afterAll(async () => {
	config.isRateLimitEnabled = wasRateLimitEnabled;
	await stopTestServer();
});

describe("A07 Authentication Failures - hastighetsbegränsningen", () => {
	it("det elfte anropet till inloggningen ger 429", async () => {
		for (let i = 0; i < MAX_ATTEMPTS; i++) {
			const response = await callApi("/api/auth/login", {
				body: {},
				method: "POST",
			});
			expect(response.status).toBe(400);
		}

		const blockedResponse = await callApi("/api/auth/login", {
			body: {},
			method: "POST",
		});
		expect(blockedResponse.status).toBe(429);
		expect(await readJson(blockedResponse, errorSchema)).toEqual({
			error: AUTHENTICATION_MESSAGES.form.tooManyAttempts,
		});
	});

	// Nginx lägger till klientens riktiga IP-adress sist i X-Forwarded-For. När API:et nås via en proxy använder vi den adressen och ignorerar eventuella adresser som klienten själv har skickat med.
	it("ett förfalskat X-Forwarded-For ger ingen ny kvot", async () => {
		app.set("trust proxy", 1);

		for (let i = 0; i < MAX_ATTEMPTS; i++) {
			const response = await fetch(`${getBaseUrl()}/api/auth/login`, {
				body: "{}",
				headers: {
					"content-type": "application/json",
					"x-forwarded-for": `10.0.0.${i}, 203.0.113.7`,
				},
				method: "POST",
			});
			expect(response.status).toBe(400);
		}

		const blockedResponse = await fetch(`${getBaseUrl()}/api/auth/login`, {
			body: "{}",
			headers: {
				"content-type": "application/json",
				"x-forwarded-for": "10.0.0.99, 203.0.113.7",
			},
			method: "POST",
		});
		expect(blockedResponse.status).toBe(429);
	});
});

describe("Hastighetsbegränsningen i GraphQL", () => {
	it("det 101:a anropet till samma fält ger 429", async () => {
		const callRegions = (): Promise<Response> =>
			callApi("/graphql", { body: { query: "{ regions }" }, method: "POST" });

		for (let i = 0; i < GRAPHQL_MAX_CALLS; i++) {
			const response = await callRegions();
			expect(response.status).toBe(200);
		}

		const blockedResponse = await callRegions();
		expect(blockedResponse.status).toBe(429);
	});
});
