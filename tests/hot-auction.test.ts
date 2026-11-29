import { describe, expect, test } from 'bun:test'

import { nextReconnectDelay } from '@/lib/hot-auction/backoff'
import {
	computeFreshness,
	secondsUntilRefresh,
} from '@/lib/hot-auction/freshness'
import { resolveHotAuctionWsUrl } from '@/lib/hot-auction/url'

describe('resolveHotAuctionWsUrl', () => {
	test('prefers the page origin so SameSite cookies reach /ws', () => {
		expect(
			resolveHotAuctionWsUrl({
				apiBase: 'https://api.stalhub.dev',
				origin: 'https://stalhub.dev',
			})
		).toBe('wss://stalhub.dev/ws')
	})

	test('prefers the API origin in development', () => {
		expect(
			resolveHotAuctionWsUrl({
				apiBase: 'http://localhost:3001',
				origin: 'http://localhost:3000',
				prefer: 'api',
			})
		).toBe('ws://localhost:3001/ws')
	})

	test('keeps the port and switches ws scheme for http', () => {
		expect(
			resolveHotAuctionWsUrl({
				apiBase: 'http://localhost:3001',
				origin: 'http://localhost:3000',
			})
		).toBe('ws://localhost:3000/ws')
	})

	test('drops the api path such as /api/v1', () => {
		expect(
			resolveHotAuctionWsUrl({
				apiBase: 'https://stalhub.dev/api/v1',
				origin: 'https://stalhub.dev',
			})
		).toBe('wss://stalhub.dev/ws')
	})

	test('falls back to the API base without a page origin', () => {
		expect(
			resolveHotAuctionWsUrl({
				apiBase: 'https://api.stalhub.dev/api/v1',
				origin: null,
			})
		).toBe('wss://api.stalhub.dev/ws')
	})

	test('uses an explicit absolute wss url as-is', () => {
		expect(
			resolveHotAuctionWsUrl({
				explicit: 'wss://ws.stalhub.dev/ws',
				apiBase: 'https://api.stalhub.dev',
				origin: null,
			})
		).toBe('wss://ws.stalhub.dev/ws')
	})

	test('converts an explicit https url to wss', () => {
		expect(
			resolveHotAuctionWsUrl({
				explicit: 'https://ws.stalhub.dev/ws',
				apiBase: null,
				origin: null,
			})
		).toBe('wss://ws.stalhub.dev/ws')
	})

	test('resolves an explicit relative path against the origin', () => {
		expect(
			resolveHotAuctionWsUrl({
				explicit: '/socket',
				apiBase: 'https://api.stalhub.dev',
				origin: 'https://stalhub.dev',
			})
		).toBe('wss://stalhub.dev/socket')
	})

	test('falls back to the page origin without an API base', () => {
		expect(
			resolveHotAuctionWsUrl({
				apiBase: null,
				origin: 'http://localhost:3000',
			})
		).toBe('ws://localhost:3000/ws')
	})

	test('returns null when nothing usable is configured', () => {
		expect(
			resolveHotAuctionWsUrl({ apiBase: null, origin: null })
		).toBeNull()
		expect(
			resolveHotAuctionWsUrl({
				explicit: 'not a url',
				apiBase: null,
				origin: null,
			})
		).toBeNull()
	})
})

describe('nextReconnectDelay', () => {
	test('grows exponentially and is capped', () => {
		const mid = () => 0.5
		const delays = [0, 1, 2, 3].map((attempt) =>
			nextReconnectDelay(attempt, mid)
		)
		expect(delays).toEqual([1000, 2000, 4000, 8000])

		expect(nextReconnectDelay(0, () => 1)).toBe(1200)
		expect(nextReconnectDelay(0, () => 0)).toBe(800)
		expect(nextReconnectDelay(50, mid)).toBe(30000)
	})
})

describe('computeFreshness', () => {
	const ttlMs = 15000
	const receivedAt = 1_000_000

	test('treats data inside twice the TTL as fresh', () => {
		expect(
			computeFreshness({ now: receivedAt + 5000, receivedAt, ttlMs })
		).toEqual({ level: 'fresh', ageMs: 5000 })
		expect(
			computeFreshness({ now: receivedAt + 30000, receivedAt, ttlMs })
				.level
		).toBe('fresh')
	})

	test('marks data between 2x and 4x TTL as aging', () => {
		expect(
			computeFreshness({ now: receivedAt + 45000, receivedAt, ttlMs })
				.level
		).toBe('aging')
	})

	test('marks data older than 4x TTL as stale', () => {
		expect(
			computeFreshness({ now: receivedAt + 61000, receivedAt, ttlMs })
				.level
		).toBe('stale')
	})

	test('returns unknown without a receive timestamp', () => {
		expect(
			computeFreshness({ now: 5, receivedAt: null, ttlMs }).level
		).toBe('unknown')
	})

	test('never reports a negative age', () => {
		expect(
			computeFreshness({ now: receivedAt - 500, receivedAt, ttlMs }).ageMs
		).toBe(0)
	})
})

describe('secondsUntilRefresh', () => {
	test('counts down to the next server refresh', () => {
		expect(
			secondsUntilRefresh({
				now: 1_000_000,
				receivedAt: 1_000_000,
				ttlMs: 15000,
			})
		).toBe(15)
		expect(
			secondsUntilRefresh({
				now: 1_007_500,
				receivedAt: 1_000_000,
				ttlMs: 15000,
			})
		).toBe(8)
	})

	test('does not go negative and returns null without data', () => {
		expect(
			secondsUntilRefresh({
				now: 1_100_000,
				receivedAt: 1_000_000,
				ttlMs: 15000,
			})
		).toBe(0)
		expect(
			secondsUntilRefresh({ now: 1, receivedAt: null, ttlMs: 15000 })
		).toBeNull()
	})
})
