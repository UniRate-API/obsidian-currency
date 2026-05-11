interface Entry<V> {
	value: V;
	expiresAt: number;
}

export class TTLCache<V> {
	private store = new Map<string, Entry<V>>();

	constructor(private now: () => number = () => Date.now()) {}

	get(key: string): V | undefined {
		const hit = this.store.get(key);
		if (!hit) return undefined;
		if (hit.expiresAt <= this.now()) {
			this.store.delete(key);
			return undefined;
		}
		return hit.value;
	}

	set(key: string, value: V, ttlMs: number): void {
		this.store.set(key, { value, expiresAt: this.now() + ttlMs });
	}

	clear(): void {
		this.store.clear();
	}

	size(): number {
		return this.store.size;
	}
}
