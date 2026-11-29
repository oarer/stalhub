import { describe, expect, test } from 'bun:test'

import { parseHotAuctionServerMessage } from '@/types/hot-auction.type'

describe('parseHotAuctionServerMessage', () => {
	test('parses ready with limits', () => {
		expect(
			parseHotAuctionServerMessage(
				JSON.stringify({
					type: 'ready',
					userId: 42,
					limits: { hotAuctionItems: 2 },
				})
			)
		).toEqual({
			type: 'ready',
			userId: 42,
			limits: { hotAuctionItems: 2 },
		})
	})

	test('tolerates missing user and limits', () => {
		expect(
			parseHotAuctionServerMessage(JSON.stringify({ type: 'ready' }))
		).toEqual({
			type: 'ready',
			userId: null,
			limits: { hotAuctionItems: 0 },
		})
	})

	test('parses subscribed with gameId', () => {
		expect(
			parseHotAuctionServerMessage(
				JSON.stringify({
					type: 'subscribed',
					topic: 'hot-auction',
					region: 'ru',
					itemId: '11205',
					gameId: '11205',
				})
			)
		).toEqual({
			type: 'subscribed',
			topic: 'hot-auction',
			region: 'ru',
			itemId: '11205',
			gameId: '11205',
		})
	})

	test('parses lots and normalises payload fields', () => {
		const parsed = parseHotAuctionServerMessage(
			JSON.stringify({
				type: 'lots',
				topic: 'hot-auction',
				region: 'eu',
				itemId: '10',
				gameId: '20',
				observedAt: '2026-11-28T12:00:00.000Z',
				cachedAt: null,
				ttlMs: 15000,
				total: 2,
				lots: [
					{
						itemId: '20',
						amount: 3,
						startPrice: 100,
						currentPrice: 150,
						buyoutPrice: 900,
						startTime: '2026-11-28T11:00:00.000Z',
						endTime: '2026-11-28T13:00:00.000Z',
						additional: { qlt: 2 },
					},
					{
						itemId: '20',
						amount: 1,
						startPrice: 50,
						startTime: '2026-11-28T11:00:00.000Z',
						endTime: '2026-11-28T13:00:00.000Z',
					},
				],
			})
		)

		expect(parsed?.type).toBe('lots')
		if (parsed?.type !== 'lots') return

		expect(parsed.region).toBe('eu')
		expect(parsed.gameId).toBe('20')
		expect(parsed.ttlMs).toBe(15000)
		expect(parsed.lots).toHaveLength(2)
		expect(parsed.lots[0]).toMatchObject({
			currentPrice: 150,
			buyoutPrice: 900,
			additional: { qlt: 2 },
		})
		expect(parsed.lots[1].currentPrice).toBeUndefined()
	})

	test('drops malformed lots instead of failing the message', () => {
		const parsed = parseHotAuctionServerMessage(
			JSON.stringify({
				type: 'lots',
				region: 'ru',
				itemId: '1',
				gameId: '1',
				ttlMs: 15000,
				total: 3,
				lots: [
					{
						itemId: '1',
						startPrice: 10,
						startTime: 'a',
						endTime: 'b',
					},
					{ itemId: '1' },
					{ startPrice: 10, startTime: 'a', endTime: 'b' },
				],
			})
		)

		expect(parsed?.type).toBe('lots')
		if (parsed?.type !== 'lots') return
		expect(parsed.lots).toHaveLength(1)
		expect(parsed.total).toBe(3)
	})

	test('parses error codes and pong', () => {
		expect(
			parseHotAuctionServerMessage(
				JSON.stringify({
					type: 'error',
					code: 'LIMIT_EXCEEDED',
					message: 'too many',
				})
			)
		).toEqual({
			type: 'error',
			code: 'LIMIT_EXCEEDED',
			message: 'too many',
		})

		expect(
			parseHotAuctionServerMessage(JSON.stringify({ type: 'pong' }))
		).toEqual({ type: 'pong' })
	})

	test('returns null for unknown, broken or non-object payloads', () => {
		expect(parseHotAuctionServerMessage('not json')).toBeNull()
		expect(parseHotAuctionServerMessage('null')).toBeNull()
		expect(parseHotAuctionServerMessage('[]')).toBeNull()
		expect(
			parseHotAuctionServerMessage(JSON.stringify({ type: 'nope' }))
		).toBeNull()
		expect(
			parseHotAuctionServerMessage(JSON.stringify({ type: 'lots' }))
		).toBeNull()
	})
})
