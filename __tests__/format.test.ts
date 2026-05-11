import { formatMoney, formatRate } from "../src/format";

describe("formatRate", () => {
	test("rounds to requested decimals", () => {
		expect(formatRate(0.923456, 4)).toBe("0.9235");
		expect(formatRate(0.923456, 2)).toBe("0.92");
	});

	test("pads zeroes for short values", () => {
		expect(formatRate(1, 4)).toBe("1.0000");
	});

	test("does not use thousand separators", () => {
		expect(formatRate(12345.678, 2)).toBe("12345.68");
	});

	test("clamps absurd decimal counts", () => {
		expect(formatRate(1, 99)).toBe("1.0000000000");
		expect(formatRate(1, -5)).toBe("1");
	});

	test("handles NaN/Infinity", () => {
		expect(formatRate(NaN, 2)).toBe("NaN");
		expect(formatRate(Infinity, 2)).toBe("Infinity");
	});
});

describe("formatMoney", () => {
	test("appends currency code", () => {
		expect(formatMoney(92.34, "EUR", 2)).toBe("92.34 EUR");
	});

	test("uppercases nothing, trusts caller", () => {
		expect(formatMoney(100, "USD", 0)).toBe("100 USD");
	});
});
