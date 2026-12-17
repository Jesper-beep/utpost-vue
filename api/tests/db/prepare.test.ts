import { afterAll, describe, expect, it } from "vitest";
import { mongo, toursCollection } from "../../src/db/mongo.ts";
import { db, pool } from "../../src/db/postgres.ts";
import { prepareDatabase } from "../../src/db/prepare.ts";
import { tours } from "../../src/db/schema/index.ts";

afterAll(async () => {
	await pool.end();
	await mongo.close();
});

describe("prepareDatabase", () => {
	it("fyller en tom MongoDB med turerna från Postgres", async () => {
		await toursCollection().deleteMany({});

		await prepareDatabase();

		const tourCount = await db.$count(tours);
		expect(await toursCollection().countDocuments()).toBe(tourCount);
	});
});
