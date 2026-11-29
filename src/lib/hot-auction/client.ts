import { nextReconnectDelay } from '@/lib/hot-auction/backoff'
import { resolveHotAuctionWsUrl } from '@/lib/hot-auction/url'
import {
	HOT_AUCTION_CLOSE_KICKED,
	HOT_AUCTION_CLOSE_UNAUTHORIZED,
	HOT_AUCTION_TOPIC,
	type HotAuctionClientMessage,
	type HotAuctionErrorMessage,
	type HotAuctionLimits,
	type HotAuctionRegion,
	parseHotAuctionServerMessage,
} from '@/types/hot-auction.type'
import type { Lot } from '@/types/item.type'

export type HotAuctionConnectionStatus =
	| 'idle'
	| 'connecting'
	| 'ready'
	| 'reconnecting'
	| 'unauthorized'
	| 'kicked'
	| 'unavailable'

export type HotAuctionSubscriptionStatus = 'pending' | 'subscribed' | 'error'

export interface HotAuctionSubscriptionState {
	region: HotAuctionRegion
	itemId: string
	gameId: string | null
	status: HotAuctionSubscriptionStatus
	lots: Lot[]
	total: number
	observedAt: string | null
	receivedAt: number | null
	ttlMs: number
	error: HotAuctionErrorMessage | null
}

export interface HotAuctionSnapshot {
	status: HotAuctionConnectionStatus
	attempt: number
	limits: HotAuctionLimits | null
	subscriptions: Record<string, HotAuctionSubscriptionState>
}

type Listener = () => void

type Desired = {
	region: HotAuctionRegion
	itemId: string
	refs: number
}

const WS_OPEN = 1
const WS_CLOSED = 3
const PING_INTERVAL_MS = 25_000
const PONG_TIMEOUT_MS = 10_000
const IDLE_CLOSE_MS = 30_000
const MAX_ATTEMPTS_WITHOUT_OPEN = 5
const UNAUTHORIZED_COOLDOWN_MS = 5 * 60_000
const DEFAULT_TTL_MS = 15_000

export const hotAuctionSubscriptionKey = (
	region: string,
	itemId: string
): string => `${region}:${itemId}`

function emptySubscription(
	region: HotAuctionRegion,
	itemId: string
): HotAuctionSubscriptionState {
	return {
		region,
		itemId,
		gameId: null,
		status: 'pending',
		lots: [],
		total: 0,
		observedAt: null,
		receivedAt: null,
		ttlMs: DEFAULT_TTL_MS,
		error: null,
	}
}

export class HotAuctionClient {
	private ws: WebSocket | null = null

	private desired = new Map<string, Desired>()

	private subscriptions = new Map<string, HotAuctionSubscriptionState>()

	private status: HotAuctionConnectionStatus = 'idle'

	private attempt = 0

	private limits: HotAuctionLimits | null = null

	private reconnectTimer: ReturnType<typeof setTimeout> | null = null

	private idleTimer: ReturnType<typeof setTimeout> | null = null

	private pingTimer: ReturnType<typeof setInterval> | null = null

	private pongTimer: ReturnType<typeof setTimeout> | null = null

	private listeners = new Set<Listener>()

	private snapshot: HotAuctionSnapshot = {
		status: 'idle',
		attempt: 0,
		limits: null,
		subscriptions: {},
	}

	private authRetryDone = false

	private everOpened = false

	private unauthorizedUntil = 0

	subscribeStore = (listener: Listener): (() => void) => {
		this.listeners.add(listener)
		return () => {
			this.listeners.delete(listener)
		}
	}

	getSnapshot = (): HotAuctionSnapshot => this.snapshot

	subscribe({
		itemId,
		region,
	}: {
		itemId: string
		region: HotAuctionRegion
	}): () => void {
		const key = hotAuctionSubscriptionKey(region, itemId)
		const existing = this.desired.get(key)

		if (existing) {
			existing.refs += 1
		} else {
			this.desired.set(key, { region, itemId, refs: 1 })
			this.subscriptions.set(key, emptySubscription(region, itemId))
		}

		this.clearIdleTimer()

		if (this.status === 'unavailable' && !this.ws) {
			this.attempt = 0
			this.everOpened = false
		}

		if (
			!this.ws &&
			this.status === 'unauthorized' &&
			Date.now() < this.unauthorizedUntil
		) {
			this.publish()
			return () => this.release(key)
		}

		if (!this.ws || this.ws.readyState === WS_CLOSED) {
			this.connect()
		} else if (this.status === 'ready' && !existing) {
			this.sendSubscribe(region, itemId)
		}

		this.publish()

		let active = true
		return () => {
			if (!active) return
			active = false
			this.release(key)
		}
	}

	getSubscription(
		region: HotAuctionRegion,
		itemId: string
	): HotAuctionSubscriptionState | null {
		return (
			this.subscriptions.get(hotAuctionSubscriptionKey(region, itemId)) ??
			null
		)
	}

	disconnect(): void {
		this.reset()
		this.status = 'idle'
		this.authRetryDone = false
		this.unauthorizedUntil = 0
		this.attempt = 0
		this.publish()
	}

	retry(): void {
		this.reset()
		this.status = 'idle'
		this.unauthorizedUntil = 0
		this.attempt = 0
		if (this.desired.size > 0) this.connect()
		this.publish()
	}

	private markUnauthorized(): void {
		this.status = 'unauthorized'
		this.unauthorizedUntil = Date.now() + UNAUTHORIZED_COOLDOWN_MS
		this.publish()
	}

	private refreshSessionThenReconnect(): void {
		this.status = 'reconnecting'
		this.publish()

		void (async () => {
			try {
				const { apiClient } = await import(
					'@/app/api/interceptors/root.interceptor'
				)
				await apiClient.post('/api/v1/auth/refresh', undefined, {
					skipAuthRefresh: true,
				})
				this.retry()
			} catch {
				this.markUnauthorized()
			}
		})()
	}

	private release(key: string): void {
		const entry = this.desired.get(key)
		if (!entry) return

		entry.refs -= 1
		if (entry.refs > 0) return

		this.desired.delete(key)
		this.subscriptions.delete(key)

		if (this.status === 'ready') {
			this.send({
				type: 'unsubscribe',
				topic: HOT_AUCTION_TOPIC,
				region: entry.region,
				itemId: entry.itemId,
			})
		}

		this.publish()

		if (this.desired.size === 0) {
			this.clearIdleTimer()
			this.idleTimer = setTimeout(() => {
				this.idleTimer = null
				if (this.desired.size === 0) this.reset()
				this.status = 'idle'
				this.publish()
			}, IDLE_CLOSE_MS)
		}
	}

	private wsUrl(): string | null {
		const isDev = process.env.NODE_ENV !== 'production'

		return resolveHotAuctionWsUrl({
			explicit: process.env.NEXT_PUBLIC_HOT_AUCTION_WS_URL,
			apiBase: process.env.NEXT_PUBLIC_API,
			origin:
				typeof window !== 'undefined' ? window.location.origin : null,
			prefer: isDev ? 'api' : 'origin',
		})
	}

	private connect(): void {
		this.clearReconnectTimer()

		const url = this.wsUrl()
		if (!url || typeof WebSocket === 'undefined') {
			this.status = 'unavailable'
			this.publish()
			return
		}

		this.status = this.attempt > 0 ? 'reconnecting' : 'connecting'
		this.publish()

		let socket: WebSocket
		try {
			socket = new WebSocket(url)
		} catch {
			this.scheduleReconnect()
			return
		}

		this.ws = socket

		socket.onopen = () => {
			if (this.ws !== socket) return
			this.attempt = 0
			this.everOpened = true
			this.startPing()
		}

		socket.onmessage = (event) => {
			if (this.ws !== socket) return
			if (typeof event.data !== 'string') return

			const message = parseHotAuctionServerMessage(event.data)
			if (!message) return

			this.handleMessage(message)
		}

		socket.onerror = () => {
			// `onclose` follows and owns reconnection.
		}

		socket.onclose = (event) => {
			if (this.ws !== socket) return
			this.ws = null
			this.stopPing()

			if (event.code === HOT_AUCTION_CLOSE_UNAUTHORIZED) {
				if (!this.authRetryDone) {
					this.authRetryDone = true
					this.refreshSessionThenReconnect()
					return
				}
				this.markUnauthorized()
				return
			}
			if (event.code === HOT_AUCTION_CLOSE_KICKED) {
				this.status = 'kicked'
				this.publish()
				return
			}

			this.scheduleReconnect()
		}
	}

	private closeSocket(): void {
		if (!this.ws) return
		const socket = this.ws
		this.ws = null
		socket.onopen = null
		socket.onmessage = null
		socket.onerror = null
		socket.onclose = null
		try {
			socket.close()
		} catch {
			// already closed
		}
	}

	private reset(): void {
		this.clearReconnectTimer()
		this.clearIdleTimer()
		this.stopPing()
		this.closeSocket()
	}

	private scheduleReconnect(): void {
		this.stopPing()

		if (!this.everOpened && this.attempt >= MAX_ATTEMPTS_WITHOUT_OPEN) {
			this.status = 'unavailable'
			this.publish()
			return
		}

		this.status = this.desired.size > 0 ? 'reconnecting' : 'idle'
		this.publish()

		if (this.desired.size === 0) return

		const delay = nextReconnectDelay(this.attempt)
		this.attempt += 1
		this.clearReconnectTimer()
		this.reconnectTimer = setTimeout(() => {
			this.reconnectTimer = null
			this.connect()
		}, delay)
	}

	private handleMessage(
		message: ReturnType<typeof parseHotAuctionServerMessage>
	): void {
		if (!message) return

		switch (message.type) {
			case 'ready': {
				this.status = 'ready'
				this.authRetryDone = false
				this.limits = message.limits
				this.resubscribeAll()
				break
			}
			case 'pong': {
				this.clearPongTimer()
				break
			}
			case 'subscribed': {
				const key = hotAuctionSubscriptionKey(
					message.region as HotAuctionRegion,
					message.itemId
				)
				const current = this.subscriptions.get(key)
				if (current) {
					this.subscriptions.set(key, {
						...current,
						gameId: message.gameId,
						status: 'subscribed',
						error: null,
					})
				}
				break
			}
			case 'unsubscribed':
				break
			case 'lots': {
				const region = message.region as HotAuctionRegion
				const key = hotAuctionSubscriptionKey(region, message.itemId)
				const current =
					this.subscriptions.get(key) ??
					emptySubscription(region, message.itemId)
				this.subscriptions.set(key, {
					...current,
					gameId: message.gameId,
					status: 'subscribed',
					lots: message.lots,
					total: message.total,
					observedAt: message.observedAt,
					receivedAt: Date.now(),
					ttlMs: message.ttlMs,
					error: null,
				})
				break
			}
			case 'error': {
				this.handleServerError(message)
				break
			}
		}

		this.publish()
	}

	private handleServerError(error: HotAuctionErrorMessage): void {
		const targets =
			error.code === 'LIMIT_EXCEEDED' || error.code === 'ITEM_NOT_FOUND'
				? [...this.subscriptions.values()].filter(
						(sub) => sub.status === 'pending'
					)
				: []

		if (targets.length === 0) {
			if (error.code === 'UPSTREAM_ERROR') {
				for (const [key, sub] of this.subscriptions) {
					this.subscriptions.set(key, {
						...sub,
						status: sub.receivedAt ? 'subscribed' : 'error',
						error,
					})
				}
			}
			return
		}

		for (const sub of targets) {
			const key = hotAuctionSubscriptionKey(sub.region, sub.itemId)
			this.subscriptions.set(key, {
				...sub,
				status: 'error',
				error,
			})
		}
	}

	private resubscribeAll(): void {
		const limit = this.limits?.hotAuctionItems ?? 0
		let sent = 0

		for (const [key, entry] of this.desired) {
			const current =
				this.subscriptions.get(key) ??
				emptySubscription(entry.region, entry.itemId)

			if (limit > 0 && sent >= limit) {
				this.subscriptions.set(key, {
					...current,
					status: 'error',
					error: {
						type: 'error',
						code: 'LIMIT_EXCEEDED',
						message: `At most ${limit} item(s) per connection`,
					},
				})
				continue
			}

			this.subscriptions.set(key, {
				...current,
				status: 'pending',
				error: null,
			})
			this.sendSubscribe(entry.region, entry.itemId)
			sent += 1
		}
	}

	private sendSubscribe(region: HotAuctionRegion, itemId: string): void {
		this.send({
			type: 'subscribe',
			topic: HOT_AUCTION_TOPIC,
			region,
			itemId,
		})
	}

	private send(message: HotAuctionClientMessage): void {
		if (!this.ws || this.ws.readyState !== WS_OPEN) return
		try {
			this.ws.send(JSON.stringify(message))
		} catch {
			// socket died between check and send; onclose handles it
		}
	}

	private startPing(): void {
		this.stopPing()
		const ping = () => {
			if (!this.ws || this.ws.readyState !== WS_OPEN) return
			this.send({ type: 'ping' })
			this.clearPongTimer()
			this.pongTimer = setTimeout(() => {
				this.pongTimer = null
				this.closeSocket()
				this.scheduleReconnect()
			}, PONG_TIMEOUT_MS)
		}

		this.pingTimer = setInterval(ping, PING_INTERVAL_MS)
	}

	private stopPing(): void {
		if (this.pingTimer) {
			clearInterval(this.pingTimer)
			this.pingTimer = null
		}
		this.clearPongTimer()
	}

	private clearPongTimer(): void {
		if (this.pongTimer) {
			clearTimeout(this.pongTimer)
			this.pongTimer = null
		}
	}

	private clearReconnectTimer(): void {
		if (this.reconnectTimer) {
			clearTimeout(this.reconnectTimer)
			this.reconnectTimer = null
		}
	}

	private clearIdleTimer(): void {
		if (this.idleTimer) {
			clearTimeout(this.idleTimer)
			this.idleTimer = null
		}
	}

	private publish(): void {
		const subscriptions: Record<string, HotAuctionSubscriptionState> = {}
		for (const [key, value] of this.subscriptions) {
			subscriptions[key] = value
		}

		this.snapshot = {
			status: this.status,
			attempt: this.attempt,
			limits: this.limits,
			subscriptions,
		}

		for (const listener of this.listeners) listener()
	}
}

export const hotAuctionClient = new HotAuctionClient()
