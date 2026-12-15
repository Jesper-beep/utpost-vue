import { setTimeout as sleep } from "node:timers/promises";
import { sql } from "drizzle-orm";
import { config } from "../config/env.ts";
import { unwrapDrizzleError } from "../lib/database-errors.ts";
import { runMigrations } from "./migrate.ts";
import { migrateLogs } from "./migrate-logs.ts";
import { db } from "./postgres.ts";
import { users } from "./schema/users/index.ts";
import { seed } from "./seed.ts";

const MAX_ATTEMPTS = 30;
const RETRY_DELAY_MILLISECONDS = 2000;

const describeError = (error: unknown): string => {
	const unwrappedError = unwrapDrizzleError(error);
	// Om Node inte kan ansluta till någon av värdens adresser, exempelvis `::1` eller `127.0.0.1`, genereras ett `AggregateError` utan felmeddelande.
	if (unwrappedError instanceof AggregateError) {
		return unwrappedError.errors.map(describeError).join(", ");
	}
	if (unwrappedError instanceof Error) {
		return unwrappedError.message;
	} else {
		return "okänt fel";
	}
};

// Databaserna startar i samma app som API:et och det finns ingen startordning. MongoDB skapar dessutom användaren på en tillfällig server innan den riktiga startar.
const retry = async (
	name: string,
	task: () => Promise<void>,
): Promise<void> => {
	for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
		try {
			await task();
			return;
		} catch (error) {
			console.log(
				`prepare: försök ${attempt}/${MAX_ATTEMPTS} med ${name} misslyckades: ${describeError(error)}`,
			);
			await sleep(RETRY_DELAY_MILLISECONDS);
		}
	}
	throw new Error(`prepare: ${name} misslyckades ${MAX_ATTEMPTS} gånger`);
};

const checkPostgres = async (): Promise<void> => {
	await db.execute(sql`select 1`);
};

const seedIfEmpty = async (): Promise<void> => {
	const userCount = await db.$count(users);
	if (userCount > 0) {
		console.log(`prepare: ${userCount} användare finns redan, ingen seed`);
		return;
	}
	console.log("prepare: tom databas, seedar");
	await seed();
};

// Körs före att API:et börjar lyssna. Migreringarna körs alltid. Testdata läggs bara in när SEED_ON_START=1.
export const prepareDatabase = async (): Promise<void> => {
	await retry("Postgres", checkPostgres);
	await runMigrations();
	if (config.seedOnStart) {
		await seedIfEmpty();
		// MongoDB är en kopia av tour_logs i Postgres och synkroniseras vid varje uppstart. Om en uppstart avbryts återställs eventuella saknade data automatiskt vid nästa uppstart.
		await retry("MongoDB", migrateLogs);
	}
};
