export type HotAuctionFreshnessLevel = 'fresh' | 'aging' | 'stale' | 'unknown'

export const FRESHNESS_AGING_FACTOR = 2
export const FRESHNESS_STALE_FACTOR = 4

export function computeFreshness({
	now,
	receivedAt,
	ttlMs,
}: {
	now: number
	receivedAt: number | null | undefined
	ttlMs: number | null | undefined
}): { level: HotAuctionFreshnessLevel; ageMs: number | null } {
	if (!receivedAt || !Number.isFinite(receivedAt)) {
		return { level: 'unknown', ageMs: null }
	}

	const ageMs = Math.max(0, now - receivedAt)
	const ttl = ttlMs && ttlMs > 0 ? ttlMs : 15000

	if (ageMs <= ttl * FRESHNESS_AGING_FACTOR) {
		return { level: 'fresh', ageMs }
	}
	if (ageMs <= ttl * FRESHNESS_STALE_FACTOR) {
		return { level: 'aging', ageMs }
	}
	return { level: 'stale', ageMs }
}

export function secondsUntilRefresh({
	now,
	receivedAt,
	ttlMs,
}: {
	now: number
	receivedAt: number | null | undefined
	ttlMs: number | null | undefined
}): number | null {
	if (!receivedAt || !Number.isFinite(receivedAt)) return null
	const ttl = ttlMs && ttlMs > 0 ? ttlMs : 15000
	return Math.max(0, Math.ceil((receivedAt + ttl - now) / 1000))
}
