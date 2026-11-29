import { afterAll, beforeAll, expect, test } from 'bun:test'

import { HotAuctionClient } from '@/lib/hot-auction/client'

type ServerBehaviour = {
	closeOnHandshake?: boolean
}

const received: Record<string, unknown>[] = []
const sockets = new Set<ServerSocketLike>()
let behaviour: ServerBehaviour = {}

type ServerSocketLike = { close: (code?: number, reason?: string) => void }
let server: ReturnType<typeof Bun.serve>

function waitFor(predicate: () => boolean, timeoutMs = 4000): Promise<void> {
	return new Promise((resolve, reject) => {
		const started = Date.now()
		const tick = () => {
			if (predicate()) return resolve()
			if (Date.now() - started > timeoutMs) {
				return reject(new Error('timeout'))
			}
			setTimeout(tick, 20)
		}
		tick()
	})
}

beforeAll(() => {
	server = Bun.serve({
		port: 0,
		fetch(request, serverInstance) {
			const url = new URL(request.url)
			if (url.pathname !== '/ws') {
				return new Response('not found', { status: 404 })
			}
			if (serverInstance.upgrade(request, { data: null }))
				return undefined
			return new Response('upgrade failed', { status: 400 })
		},
		websocket: {
			open(ws) {
				sockets.add(ws)
				if (behaviour.closeOnHandshake) {
					ws.close(4401, 'unauthorized')
					return
				}
				ws.send(
					JSON.stringify({
						type: 'ready',
						userId: 7,
						limits: { hotAuctionItems: 2 },
					})
				)
			},
			close(ws) {
				sockets.delete(ws)
			},
			message(ws, raw) {
				const message = JSON.parse(String(raw)) as Record<
					string,
					unknown
				>
				received.push(message)

				if (message.type === 'ping') {
					ws.send(JSON.stringify({ type: 'pong' }))
					return
				}

				if (message.type !== 'subscribe') return

				ws.send(
					JSON.stringify({
						type: 'subscribed',
						topic: message.topic,
						region: message.region,
						itemId: message.itemId,
						gameId: message.itemId,
					})
				)
				ws.send(
					JSON.stringify({
						type: 'lots',
						topic: message.topic,
						region: message.region,
						itemId: message.itemId,
						gameId: message.itemId,
						observedAt: new Date().toISOString(),
						cachedAt: new Date().toISOString(),
						ttlMs: 15000,
						total: 1,
						lots: [
							{
								itemId: message.itemId,
								amount: 2,
								startPrice: 100,
								buyoutPrice: 500,
								startTime: '2026-11-28T10:00:00.000Z',
								endTime: '2026-11-28T12:00:00.000Z',
							},
						],
					})
				)
			},
		},
	})
	process.env.NEXT_PUBLIC_HOT_AUCTION_WS_URL = `ws://127.0.0.1:${server.port}/ws`
})

afterAll(() => {
	server.stop(true)
	delete process.env.NEXT_PUBLIC_HOT_AUCTION_WS_URL
})

test('subscribes over a real socket and receives lots', async () => {
	received.length = 0
	behaviour = {}

	const client = new HotAuctionClient()
	const off = client.subscribe({ region: 'ru', itemId: '11205' })

	await waitFor(() => client.getSnapshot().status === 'ready')
	await waitFor(
		() => client.getSubscription('ru', '11205')?.receivedAt != null
	)

	const state = client.getSubscription('ru', '11205')
	expect(state?.status).toBe('subscribed')
	expect(state?.gameId).toBe('11205')
	expect(state?.total).toBe(1)
	expect(state?.lots[0]?.buyoutPrice).toBe(500)
	expect(state?.ttlMs).toBe(15000)

	expect(received[0]).toEqual({
		type: 'subscribe',
		topic: 'hot-auction',
		region: 'ru',
		itemId: '11205',
	})

	off()
	await waitFor(() =>
		received.some((message) => message.type === 'unsubscribe')
	)
	await waitFor(() => client.getSubscription('ru', '11205') === null)
	expect(received.at(-1)).toEqual({
		type: 'unsubscribe',
		topic: 'hot-auction',
		region: 'ru',
		itemId: '11205',
	})
	client.disconnect()
})

test('reconnects and resubscribes after an unexpected close', async () => {
	received.length = 0
	behaviour = {}

	const client = new HotAuctionClient()
	const off = client.subscribe({ region: 'eu', itemId: '99' })

	await waitFor(() => client.getSubscription('eu', '99')?.receivedAt != null)
	expect(received.filter((m) => m.type === 'subscribe')).toHaveLength(1)

	for (const socket of sockets) socket.close(1011, 'boom')
	sockets.clear()

	await waitFor(
		() =>
			client.getSnapshot().status === 'reconnecting' ||
			client.getSubscription('eu', '99')?.receivedAt == null
	)

	await waitFor(
		() => received.filter((m) => m.type === 'subscribe').length === 2
	)
	await waitFor(() => client.getSubscription('eu', '99')?.receivedAt != null)
	expect(client.getSnapshot().status).toBe('ready')

	off()
	client.disconnect()
})

test('surfaces 4401 as unauthorized after one refresh attempt', async () => {
	received.length = 0
	behaviour = { closeOnHandshake: true }

	const client = new HotAuctionClient()
	const off = client.subscribe({ region: 'ru', itemId: '1' })

	await waitFor(() => client.getSnapshot().status === 'unauthorized', 6000)
	expect(client.getSnapshot().status).toBe('unauthorized')

	off()
	client.disconnect()
	behaviour = {}
})
