export const RECONNECT_BASE_MS = 1000
export const RECONNECT_MAX_MS = 30000
export const RECONNECT_JITTER = 0.2

export function nextReconnectDelay(
	attempt: number,
	random: () => number = Math.random
): number {
	const exponent = Math.max(0, Math.floor(attempt))
	const base = Math.min(RECONNECT_MAX_MS, RECONNECT_BASE_MS * 2 ** exponent)
	const factor = 1 - RECONNECT_JITTER + random() * RECONNECT_JITTER * 2
	return Math.round(base * factor)
}
