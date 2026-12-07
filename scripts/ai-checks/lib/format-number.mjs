// Skriver ett tal med vanligt mellanslag mellan tusentalen, till exempel 60 000.

// sv-SE skiljer tusentalen med ett hårt mellanslag, som inte är ett ASCII-tecken.
const WHITESPACE_PATTERN = /\s/g;

export const formatNumber = (value) => {
	return value.toLocaleString("sv-SE").replaceAll(WHITESPACE_PATTERN, " ");
};
