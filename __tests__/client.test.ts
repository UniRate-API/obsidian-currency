import { requestUrl } from "obsidian";
import { UniRateClient, UniRateClientError } from "../src/client";

const mockedRequestUrl = requestUrl as unknown as jest.Mock;

function makeResponse(body: unknown, status = 200) {
	return {
		status,
		headers: {},
		arrayBuffer: new ArrayBuffer(0),
		text: JSON.stringify(body),
		json: body,
	};
}

describe("UniRateClient", () => {
	beforeEach(() => {
		mockedRequestUrl.mockReset();
	});

	test("getRate hits /api/rates and returns the target rate", async () => {
		mockedRequestUrl.mockResolvedValueOnce(makeResponse({ rates: { EUR: 0.92 } }));
		const c = new UniRateClient("k");
		expect(await c.getRate("USD", "EUR")).toBe(0.92);
		const call = mockedRequestUrl.mock.calls[0][0];
		expect(call.url).toContain("/api/rates");
		expect(call.url).toContain("from=USD");
		expect(call.url).toContain("to=EUR");
		expect(call.url).toContain("api_key=k");
	});

	test("getRate routes to historical endpoint when date is given", async () => {
		mockedRequestUrl.mockResolvedValueOnce(makeResponse({ rates: { EUR: 0.91 } }));
		const c = new UniRateClient("k");
		expect(await c.getRate("USD", "EUR", "2024-01-15")).toBe(0.91);
		expect(mockedRequestUrl.mock.calls[0][0].url).toContain("/api/historical/rates");
		expect(mockedRequestUrl.mock.calls[0][0].url).toContain("date=2024-01-15");
	});

	test("convert multiplies amount by rate", async () => {
		mockedRequestUrl.mockResolvedValueOnce(makeResponse({ rates: { EUR: 0.5 } }));
		const c = new UniRateClient("k");
		const r = await c.convert("USD", "EUR", 100);
		expect(r.rate).toBe(0.5);
		expect(r.result).toBe(50);
	});

	test("throws AuthenticationError-style on 401", async () => {
		mockedRequestUrl.mockResolvedValueOnce(makeResponse({}, 401));
		const c = new UniRateClient("bad");
		await expect(c.getRate("USD", "EUR")).rejects.toMatchObject({
			name: "UniRateClientError",
			status: 401,
		});
	});

	test("throws on 403 with Pro-plan message", async () => {
		mockedRequestUrl.mockResolvedValueOnce(makeResponse({}, 403));
		const c = new UniRateClient("k");
		await expect(c.getRate("USD", "XAU", "2024-01-15")).rejects.toMatchObject({
			status: 403,
			message: expect.stringContaining("Pro"),
		});
	});

	test("throws on 429", async () => {
		mockedRequestUrl.mockResolvedValueOnce(makeResponse({}, 429));
		const c = new UniRateClient("k");
		await expect(c.getRate("USD", "EUR")).rejects.toMatchObject({ status: 429 });
	});

	test("throws on 404", async () => {
		mockedRequestUrl.mockResolvedValueOnce(makeResponse({}, 404));
		const c = new UniRateClient("k");
		await expect(c.getRate("USD", "ZZZ")).rejects.toMatchObject({ status: 404 });
	});

	test("throws when API key is missing", async () => {
		const c = new UniRateClient("");
		await expect(c.getRate("USD", "EUR")).rejects.toBeInstanceOf(UniRateClientError);
		expect(mockedRequestUrl).not.toHaveBeenCalled();
	});

	test("listCurrencies sorts and returns the list", async () => {
		mockedRequestUrl.mockResolvedValueOnce(
			makeResponse({ currencies: ["EUR", "USD", "GBP"] }),
		);
		const c = new UniRateClient("k");
		expect(await c.listCurrencies()).toEqual(["EUR", "GBP", "USD"]);
	});

	test("throws when /api/rates response is missing target", async () => {
		mockedRequestUrl.mockResolvedValueOnce(makeResponse({ rates: { JPY: 150 } }));
		const c = new UniRateClient("k");
		await expect(c.getRate("USD", "EUR")).rejects.toBeInstanceOf(UniRateClientError);
	});

	test("sends Accept: application/json header (workaround for /api/currencies HTML 404)", async () => {
		mockedRequestUrl.mockResolvedValueOnce(makeResponse({ currencies: ["USD"] }));
		const c = new UniRateClient("k");
		await c.listCurrencies();
		const call = mockedRequestUrl.mock.calls[0][0];
		expect(call.headers).toMatchObject({ Accept: "application/json" });
	});
});
