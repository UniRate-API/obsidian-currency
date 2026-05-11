import { TTLCache } from "../src/cache";

describe("TTLCache", () => {
	test("returns set value before TTL expires", () => {
		let now = 1_000_000;
		const cache = new TTLCache<number>(() => now);
		cache.set("k", 42, 60_000);
		now += 30_000;
		expect(cache.get("k")).toBe(42);
	});

	test("evicts after TTL expires", () => {
		let now = 1_000_000;
		const cache = new TTLCache<number>(() => now);
		cache.set("k", 42, 60_000);
		now += 60_001;
		expect(cache.get("k")).toBeUndefined();
		expect(cache.size()).toBe(0);
	});

	test("returns undefined for unknown key", () => {
		const cache = new TTLCache<number>();
		expect(cache.get("missing")).toBeUndefined();
	});

	test("clear empties the store", () => {
		const cache = new TTLCache<number>();
		cache.set("a", 1, 1000);
		cache.set("b", 2, 1000);
		expect(cache.size()).toBe(2);
		cache.clear();
		expect(cache.size()).toBe(0);
		expect(cache.get("a")).toBeUndefined();
	});

	test("overwrites existing key with fresh TTL", () => {
		let now = 1_000_000;
		const cache = new TTLCache<number>(() => now);
		cache.set("k", 1, 1000);
		now += 500;
		cache.set("k", 2, 1000);
		now += 800;
		expect(cache.get("k")).toBe(2);
	});
});
