import { afterEach, beforeEach, describe, expect, jest, test } from 'bun:test'

import { HotAuctionClient } from '@/lib/hot-auction/client'

class FakeWebSocket {
	static CONNECTING = 0
	static OPEN = 1
	static CLOSING = 2
	static CLOSED = 3
	static instances: FakeWebSocket[] = []

	url: string
	readyState = FakeWebSocket.CONNECTING
	sent: string[] = []
	onopen: (() => void) | null = null
	onmessage: ((event: { data: string }) => void) | null = null
	onerror: (() => void) | null = null
	onclose: ((event: { code: number }) => void) | null = null

	constructor(url: string) {
		this.url = url
		FakeWebSocket.instances.push(this)
	}

	send(data: string) {
		this.sent.push(data)
	}

	close() {
		this.readyState = FakeWebSocket.CLOSED
	}

	open() {
		this.readyState = FakeWebSocket.OPEN
		this.onopen?.()
	}

	serverSend(payload: unknown) {
		this.onmessage?.({ data: JSON.stringify(payload) })
	}

	serverClose(code = 1006) {
		this.readyState = FakeWebSocket.CLOSED
		this.onclose?.({ code })
	}

	get parsedSent() {
		return this.sent.map((raw) => JSON.parse(raw))
	}
}

const latest = () => FakeWebSocket.instances.at(-1) as FakeWebSocket
const client = () => {
	const current = new HotAuctionClient()
	return current
}

let instance: HotAuctionClient
const originalWebSocket = globalThis.WebSocket
const originalWindow = Reflect.get(globalThis, 'window')

beforeEach(() => {
	FakeWebSocket.instances = []
	jest.useFakeTimers()
	Object.defineProperty(globalThis, 'WebSocket', {
		configurable: true,
		value: FakeWebSocket,
	})
	Object.defineProperty(globalThis, 'window', {
		configurable: true,
		value: { location: { origin: 'http://localhost:3000' } },
	})
	process.env.NEXT_PUBLIC_API = 'http://localhost:3001'
	process.env.NEXT_PUBLIC_HOT_AUCTION_WS_URL = ''
	instance = client()
})

afterEach(() => {
	jest.useRealTimers()
	Object.defineProperty(globalThis, 'WebSocket', {
		configurable: true,
		value: originalWebSocket,
	})
	if (originalWindow === undefined) {
		Reflect.deleteProperty(globalThis, 'window')
	} else {
		Object.defineProperty(globalThis, 'window', {
			configurable: true,
			value: originalWindow,
		})
	}
	delete process.env.NEXT_PUBLIC_API
	delete process.env.NEXT_PUBLIC_HOT_AUCTION_WS_URL
})

describe('HotAuctionClient', () => {
	test('subscribes on ready and shares one socket between hooks', () => {
		const offA = instance.subscribe({ region: 'ru', itemId: '1' })
		const offB = instance.subscribe({ region: 'ru', itemId: '1' })

		expect(FakeWebSocket.instances).toHaveLength(1)
		expect(latest().url).toBe('ws://localhost:3001/ws')

		latest().open()
		latest().serverSend({
			type: 'ready',
			userId: 1,
			limits: { hotAuctionItems: 2 },
		})

		expect(latest().parsedSent).toEqual([
			{
				type: 'subscribe',
				topic: 'hot-auction',
				region: 'ru',
				itemId: '1',
			},
		])

		offA()
		offB()
	})

	test('pushes lots into the shared snapshot', () => {
		const off = instance.subscribe({
			region: 'ru',
			itemId: '11205',
		})

		latest().open()
		latest().serverSend({
			type: 'ready',
			userId: 1,
			limits: { hotAuctionItems: 2 },
		})
		latest().serverSend({
			type: 'subscribed',
			topic: 'hot-auction',
			region: 'ru',
			itemId: '11205',
			gameId: '11205',
		})
		latest().serverSend({
			type: 'lots',
			topic: 'hot-auction',
			region: 'ru',
			itemId: '11205',
			gameId: '11205',
			observedAt: '2026-11-28T12:00:00.000Z',
			cachedAt: null,
			ttlMs: 15000,
			total: 1,
			lots: [
				{
					itemId: '11205',
					amount: 1,
					startPrice: 10,
					buyoutPrice: 20,
					startTime: '2026-11-28T11:00:00.000Z',
					endTime: '2026-11-28T13:00:00.000Z',
				},
			],
		})

		const state = instance.getSubscription('ru', '11205')
		expect(state?.status).toBe('subscribed')
		expect(state?.gameId).toBe('11205')
		expect(state?.total).toBe(1)
		expect(state?.lots).toHaveLength(1)
		expect(state?.receivedAt).toBeNumber()

		off()
	})

	test('reconnects with backoff and resubscribes desired items', () => {
		const off = instance.subscribe({
			region: 'eu',
			itemId: '7',
		})

		latest().open()
		latest().serverSend({
			type: 'ready',
			userId: 1,
			limits: { hotAuctionItems: 2 },
		})
		expect(latest().parsedSent).toHaveLength(1)

		latest().serverClose(1006)
		expect(instance.getSnapshot().status).toBe('reconnecting')

		jest.advanceTimersByTime(2000)

		expect(FakeWebSocket.instances).toHaveLength(2)
		latest().open()
		latest().serverSend({
			type: 'ready',
			userId: 1,
			limits: { hotAuctionItems: 2 },
		})

		expect(latest().parsedSent).toEqual([
			{
				type: 'subscribe',
				topic: 'hot-auction',
				region: 'eu',
				itemId: '7',
			},
		])
		expect(instance.getSnapshot().status).toBe('ready')

		off()
	})

	test('reports LIMIT_EXCEEDED for subscriptions past the ready limit', () => {
		const offs = ['1', '2', '3'].map((itemId) =>
			instance.subscribe({ region: 'ru', itemId })
		)

		latest().open()
		latest().serverSend({
			type: 'ready',
			userId: 1,
			limits: { hotAuctionItems: 2 },
		})

		expect(latest().parsedSent).toHaveLength(2)
		expect(instance.getSubscription('ru', '3')?.error?.code).toBe(
			'LIMIT_EXCEEDED'
		)

		for (const off of offs) off()
	})

	test('unsubscribes when the last consumer releases an item', () => {
		const offA = instance.subscribe({ region: 'ru', itemId: '5' })
		const offB = instance.subscribe({ region: 'ru', itemId: '5' })

		latest().open()
		latest().serverSend({
			type: 'ready',
			userId: 1,
			limits: { hotAuctionItems: 2 },
		})

		offA()
		expect(latest().parsedSent).toHaveLength(1)

		offB()
		expect(latest().parsedSent.at(-1)).toEqual({
			type: 'unsubscribe',
			topic: 'hot-auction',
			region: 'ru',
			itemId: '5',
		})
		expect(instance.getSubscription('ru', '5')).toBeNull()
	})

	test('closes the socket after the idle grace period', () => {
		const off = instance.subscribe({
			region: 'ru',
			itemId: '9',
		})
		latest().open()
		latest().serverSend({
			type: 'ready',
			userId: 1,
			limits: { hotAuctionItems: 2 },
		})

		off()
		expect(instance.getSnapshot().status).toBe('ready')

		jest.advanceTimersByTime(30_000)
		expect(instance.getSnapshot().status).toBe('idle')
	})

	test('ping/pong keeps the socket alive and a missing pong reconnects', () => {
		const off = instance.subscribe({
			region: 'ru',
			itemId: '9',
		})
		latest().open()
		latest().serverSend({
			type: 'ready',
			userId: 1,
			limits: { hotAuctionItems: 2 },
		})

		jest.advanceTimersByTime(25_000)
		expect(latest().parsedSent.at(-1)).toEqual({ type: 'ping' })

		latest().serverSend({ type: 'pong' })
		jest.advanceTimersByTime(25_000)
		expect(instance.getSnapshot().status).toBe('ready')

		// no pong for the second ping
		jest.advanceTimersByTime(10_000)
		expect(instance.getSnapshot().status).toBe('reconnecting')

		off()
	})
})

describe('HotAuctionClient resilience', () => {
	test('stops retrying and reports unavailable when the gateway never opens', () => {
		const off = instance.subscribe({ region: 'ru', itemId: '1' })

		for (let i = 0; i < 6; i += 1) {
			latest().serverClose(1006)
			jest.advanceTimersByTime(60_000)
		}

		expect(instance.getSnapshot().status).toBe('unavailable')
		expect(FakeWebSocket.instances.length).toBeLessThanOrEqual(7)

		off()
	})

	test('honours the unauthorized cooldown before dialing again', () => {
		const off = instance.subscribe({ region: 'ru', itemId: '1' })
		const socketsBefore = FakeWebSocket.instances.length

		latest().serverClose(4401)

		jest.advanceTimersByTime(1000)

		// 4401 triggers a single cookie refresh attempt; while it is in flight the
		// client must not dial the gateway again.
		expect(['reconnecting', 'unauthorized']).toContain(
			instance.getSnapshot().status
		)
		expect(FakeWebSocket.instances.length).toBe(socketsBefore)

		off()
	})
})
