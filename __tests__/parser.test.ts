import { parseCurrencyExpr } from "../src/parser";

describe("parseCurrencyExpr", () => {
	test("recognises USD:EUR", () => {
		expect(parseCurrencyExpr("usd:eur")).toEqual({ from: "USD", to: "EUR", amount: null });
	});

	test("recognises uppercase input verbatim", () => {
		expect(parseCurrencyExpr("GBP:JPY")).toEqual({ from: "GBP", to: "JPY", amount: null });
	});

	test("recognises USD:EUR:100 amount-suffix form", () => {
		expect(parseCurrencyExpr("usd:eur:100")).toEqual({
			from: "USD",
			to: "EUR",
			amount: 100,
		});
	});

	test("recognises decimal amount", () => {
		expect(parseCurrencyExpr("usd:eur:12.5")).toEqual({
			from: "USD",
			to: "EUR",
			amount: 12.5,
		});
	});

	test("recognises European-style decimal amount", () => {
		expect(parseCurrencyExpr("usd:eur:12,5")).toEqual({
			from: "USD",
			to: "EUR",
			amount: 12.5,
		});
	});

	test("recognises prefix amount form `100 USD:EUR`", () => {
		expect(parseCurrencyExpr("100 usd:eur")).toEqual({
			from: "USD",
			to: "EUR",
			amount: 100,
		});
	});

	test("accepts > and arrow separators", () => {
		expect(parseCurrencyExpr("usd>eur")).toEqual({ from: "USD", to: "EUR", amount: null });
		expect(parseCurrencyExpr("usd→eur")).toEqual({ from: "USD", to: "EUR", amount: null });
	});

	test("tolerates whitespace", () => {
		expect(parseCurrencyExpr("  usd : eur  ")).toEqual({
			from: "USD",
			to: "EUR",
			amount: null,
		});
	});

	test("supports 4-char codes (e.g. crypto USDT)", () => {
		expect(parseCurrencyExpr("usdt:btc")).toEqual({ from: "USDT", to: "BTC", amount: null });
	});

	test("returns null for non-currency strings", () => {
		expect(parseCurrencyExpr("hello world")).toBeNull();
		expect(parseCurrencyExpr("usd")).toBeNull();
		expect(parseCurrencyExpr("123:456")).toBeNull();
		expect(parseCurrencyExpr("")).toBeNull();
		expect(parseCurrencyExpr("usd:")).toBeNull();
	});

	test("rejects 2-char codes (avoid eating timestamps like 12:30)", () => {
		expect(parseCurrencyExpr("us:eu")).toBeNull();
		expect(parseCurrencyExpr("12:30")).toBeNull();
	});

	test("rejects 6-char codes", () => {
		expect(parseCurrencyExpr("usdcad:eur")).toBeNull();
	});
});
