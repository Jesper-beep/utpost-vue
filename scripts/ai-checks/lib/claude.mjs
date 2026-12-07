// Ett anrop till språkmodellen som ai-review.mjs, ai-test.mjs och ai-explain.mjs delar. Använder https://github.com/jonatanhallenberg/utpost-ai-labb/blob/demo-onsdag-facit/scripts/lib/claude.mjs som referens.

import Anthropic from "@anthropic-ai/sdk";
import { formatNumber } from "./format-number.mjs";

// Pris: $4 per miljon tokens in och $20 per miljon tokens ut, där tänkandet räknas som ut.
// Byter ni modell: gör om utvärderingen.
const MODEL = "claude-opus-5-5";
// Taket gäller svaret med tänkandet inräknat.
const MAX_TOKENS = 16000;
// Modellens tänkande styrs av low, medium, high, xhigh eller max. Mer tänkande kostar mer och tar längre tid.
const EFFORT = "medium";
// Avböjer modellens säkerhetsfilter skickas anropet vidare till en annan modell i stället för att ge fel.
const FALLBACK_BETA = "server-side-fallback-2026-07-01";
// På fem minuter hinner modellen skriva MAX_TOKENS om den skriver minst 54 tokens per sekund.
// Två försök tar högst tio minuter, och ai-review.yml avbryter jobbet efter femton.
const REQUEST_TIMEOUT_MILLISECONDS = 300_000;
const MAX_RETRIES = 1;

export const TRUNCATED_ANSWER_NOTE = `Svaret kortades av vid ${formatNumber(MAX_TOKENS)} tokens, så det kan vara ofullständigt.`;

const requireApiKey = () => {
	if (!process.env.ANTHROPIC_API_KEY) {
		throw new Error(
			"Ingen API-nyckel hittades. Sätt miljövariabeln ANTHROPIC_API_KEY.",
		);
	}
};

const describeRequestError = (error) => {
	if (error instanceof Anthropic.AuthenticationError) {
		return "API-nyckeln godtogs inte (statuskod 401). Kontrollera ANTHROPIC_API_KEY.";
	}

	if (error instanceof Anthropic.RateLimitError) {
		return "För många anrop just nu (statuskod 429). Försök igen om en stund.";
	}

	if (error instanceof Anthropic.APIError) {
		if (error.status === undefined) {
			return `Fick inget svar från API:et (${error.message}). Kontrollera nätverket och försök igen.`;
		}

		if (error.status >= 500) {
			return `API:et har problem just nu (statuskod ${error.status}). Försök igen om en stund.`;
		}

		return `API:et godtog inte anropet (statuskod ${error.status}): ${error.message}. Meddelandet säger vad som behöver ändras.`;
	}

	return `Anropet misslyckades: ${error.message}`;
};

const requestMessage = async ({ system, user }) => {
	const client = new Anthropic({
		maxRetries: MAX_RETRIES,
		timeout: REQUEST_TIMEOUT_MILLISECONDS,
	});

	try {
		return await client.beta.messages.create({
			betas: [FALLBACK_BETA],
			fallbacks: "default",
			max_tokens: MAX_TOKENS,
			messages: [{ content: user, role: "user" }],
			model: MODEL,
			output_config: { effort: EFFORT },
			system,
		});
	} catch (error) {
		throw new Error(describeRequestError(error), { cause: error });
	}
};

const logFallbacks = (response) => {
	for (const block of response.content) {
		if (block.type === "fallback") {
			console.error(
				`claude: reservmodellen ${block.to?.model} svarade eftersom ${block.from?.model} avböjde`,
			);
		}
	}
};

const logUsage = (response) => {
	console.error(
		`claude: ${response.usage.input_tokens} tokens in, ${response.usage.output_tokens} tokens ut (${response.model}, stop_reason: ${response.stop_reason})`,
	);
};

const extractText = (response) => {
	return response.content
		.filter((block) => block.type === "text")
		.map((block) => block.text)
		.join("\n")
		.trim();
};

export const askClaude = async ({ system, user }) => {
	requireApiKey();

	const response = await requestMessage({ system, user });
	logFallbacks(response);
	logUsage(response);

	if (response.stop_reason === "refusal") {
		throw new Error(
			"Modellens säkerhetsfilter avböjde. Gör det här steget för hand.",
		);
	}

	const text = extractText(response);

	if (text === "") {
		throw new Error("Modellen svarade utan text. Kör skriptet igen.");
	}

	return { isTruncated: response.stop_reason === "max_tokens", text };
};
