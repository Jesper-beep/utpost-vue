import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { callApi, startTestServer, stopTestServer } from "../helpers/api.ts";

beforeAll(startTestServer);
afterAll(stopTestServer);

// Svaren från inloggningen och registreringen innehåller användarens namn och e-post. Raden för /api/auth måste komma efter den för /api, så testet slår larm om ordningen ändras.
describe("A02 Security Misconfiguration - Cache-Control", () => {
	it("inloggningen får no-store, även när anropet avvisas", async () => {
		const response = await callApi("/api/auth/login", {
			body: {},
			method: "POST",
		});
		expect(response.status).toBe(400);
		expect(response.headers.get("cache-control")).toBe("no-store");
	});

	it("registreringen får no-store, även när anropet avvisas", async () => {
		const response = await callApi("/api/auth/signup", {
			body: {},
			method: "POST",
		});
		expect(response.status).toBe(400);
		expect(response.headers.get("cache-control")).toBe("no-store");
	});

	it("ett REST-svar utanför /api/auth får private, no-cache", async () => {
		const response = await callApi("/api/guides");
		expect(response.status).toBe(200);
		expect(response.headers.get("cache-control")).toBe("private, no-cache");
	});

	it("ett GraphQL-svar får private, no-cache", async () => {
		const response = await callApi("/graphql", {
			body: { query: "{ regions }" },
			method: "POST",
		});
		expect(response.status).toBe(200);
		expect(response.headers.get("cache-control")).toBe("private, no-cache");
	});
});
