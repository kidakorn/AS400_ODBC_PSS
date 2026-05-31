type CacheEntry = {
	data: unknown;
	expiredAt: number;
};

const store = new Map<string, CacheEntry>();

export function getCache<T>(key: string): T | null {
	const entry = store.get(key);
	if (!entry) return null;
	if (Date.now() > entry.expiredAt) {
		store.delete(key);
		return null;
	}
	return entry.data as T;
}

export function setCache<T>(key: string, data: T, ttlSeconds = 30): void {
	store.set(key, {
		data,
		expiredAt: Date.now() + ttlSeconds * 1000,
	});
}

export function clearCache(prefix: string): void {
	for (const key of store.keys()) {
		if (key.startsWith(prefix)) store.delete(key);
	}
}