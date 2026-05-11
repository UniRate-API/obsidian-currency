/**
 * Parse an inline-code body like `usd:eur` or `usd:eur:100` or `100 usd:eur`.
 *
 * Returns `null` when the body is not a currency expression — the
 * post-processor will leave the original code element untouched.
 */
export interface CurrencyExpr {
	from: string;
	to: string;
	amount: number | null;
}

const CCY = "[A-Za-z]{3,5}";
const NUM = "-?\\d+(?:[.,]\\d+)?";

const PATTERNS: RegExp[] = [
	new RegExp(`^\\s*(${NUM})\\s+(${CCY})\\s*[:>→]\\s*(${CCY})\\s*$`),
	new RegExp(`^\\s*(${CCY})\\s*[:>→]\\s*(${CCY})\\s*[:]\\s*(${NUM})\\s*$`),
	new RegExp(`^\\s*(${CCY})\\s*[:>→]\\s*(${CCY})\\s*$`),
];

export function parseCurrencyExpr(raw: string): CurrencyExpr | null {
	if (!raw) return null;
	const text = raw.trim();

	let m = text.match(PATTERNS[0]);
	if (m) {
		return {
			amount: parseAmount(m[1]),
			from: m[2].toUpperCase(),
			to: m[3].toUpperCase(),
		};
	}

	m = text.match(PATTERNS[1]);
	if (m) {
		return {
			from: m[1].toUpperCase(),
			to: m[2].toUpperCase(),
			amount: parseAmount(m[3]),
		};
	}

	m = text.match(PATTERNS[2]);
	if (m) {
		return {
			from: m[1].toUpperCase(),
			to: m[2].toUpperCase(),
			amount: null,
		};
	}

	return null;
}

function parseAmount(s: string): number {
	return parseFloat(s.replace(",", "."));
}
