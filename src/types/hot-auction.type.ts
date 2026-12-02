import type { Lot } from '@/entities/items'

export type HotAuctionRegion = 'ru' | 'eu'
export type HotAuctionTopic = 'hot-auction'

export interface HotAuctionLimits {
	hotAuctionItems: number
}

export interface HotAuctionReadyMessage {
	type: 'ready'
	userId: number | null
	limits: HotAuctionLimits
}

export interface HotAuctionSubscribedMessage {
	type: 'subscribed'
	topic: HotAuctionTopic
	region: string
	itemId: string
	gameId: string
}

export interface HotAuctionUnsubscribedMessage {
	type: 'unsubscribed'
	topic: HotAuctionTopic
	region: string
	itemId: string
}

export interface HotAuctionLotsMessage {
	type: 'lots'
	topic: HotAuctionTopic
	region: string
	itemId: string
	gameId: string
	observedAt: string | null
	cachedAt: string | null
	ttlMs: number
	total: number
	lots: Lot[]
}

export type HotAuctionErrorCode =
	| 'LIMIT_EXCEEDED'
	| 'ITEM_NOT_FOUND'
	| 'UPSTREAM_ERROR'
	| 'BAD_REQUEST'
	| 'DISABLED'
	| 'UNAUTHORIZED'

export interface HotAuctionErrorMessage {
	type: 'error'
	code: HotAuctionErrorCode
	message: string
}

export interface HotAuctionPongMessage {
	type: 'pong'
}

export type HotAuctionServerMessage =
	| HotAuctionReadyMessage
	| HotAuctionSubscribedMessage
	| HotAuctionUnsubscribedMessage
	| HotAuctionLotsMessage
	| HotAuctionErrorMessage
	| HotAuctionPongMessage

export type HotAuctionClientMessage =
	| {
			type: 'subscribe'
			topic: HotAuctionTopic
			region: HotAuctionRegion
			itemId: string
	  }
	| {
			type: 'unsubscribe'
			topic: HotAuctionTopic
			region: HotAuctionRegion
			itemId: string
	  }
	| { type: 'ping' }

export const HOT_AUCTION_TOPIC: HotAuctionTopic = 'hot-auction'

export const HOT_AUCTION_CLOSE_UNAUTHORIZED = 4401
export const HOT_AUCTION_CLOSE_KICKED = 4403

const isRecord = (value: unknown): value is Record<string, unknown> =>
	value !== null && typeof value === 'object' && !Array.isArray(value)

const asString = (value: unknown): string | null =>
	typeof value === 'string' && value.length > 0 ? value : null

function parseLot(value: unknown): Lot | null {
	if (!isRecord(value)) return null

	const itemId = asString(value.itemId)
	const startPrice = value.startPrice
	const startTime = value.startTime
	const endTime = value.endTime

	if (itemId === null || typeof startPrice !== 'number') return null
	if (typeof startTime !== 'string' || typeof endTime !== 'string') {
		return null
	}

	return {
		itemId,
		amount: typeof value.amount === 'number' ? value.amount : 1,
		startPrice,
		...(typeof value.currentPrice === 'number'
			? { currentPrice: value.currentPrice }
			: {}),
		...(typeof value.buyoutPrice === 'number'
			? { buyoutPrice: value.buyoutPrice }
			: {}),
		startTime: startTime as unknown as Lot['startTime'],
		endTime: endTime as unknown as Lot['endTime'],
		...(isRecord(value.additional)
			? { additional: value.additional as Lot['additional'] }
			: {}),
	}
}

export function parseHotAuctionServerMessage(
	raw: string
): HotAuctionServerMessage | null {
	let data: unknown
	try {
		data = JSON.parse(raw)
	} catch {
		return null
	}

	if (!isRecord(data) || typeof data.type !== 'string') return null

	switch (data.type) {
		case 'ready': {
			const limits = isRecord(data.limits) ? data.limits : {}
			const items = limits.hotAuctionItems
			return {
				type: 'ready',
				userId: typeof data.userId === 'number' ? data.userId : null,
				limits: {
					hotAuctionItems: typeof items === 'number' ? items : 0,
				},
			}
		}
		case 'subscribed': {
			const region = asString(data.region)
			const itemId = asString(data.itemId)
			const gameId = asString(data.gameId)
			if (!region || !itemId || !gameId) return null
			return {
				type: 'subscribed',
				topic: HOT_AUCTION_TOPIC,
				region,
				itemId,
				gameId,
			}
		}
		case 'unsubscribed': {
			const region = asString(data.region)
			const itemId = asString(data.itemId)
			if (!region || !itemId) return null
			return {
				type: 'unsubscribed',
				topic: HOT_AUCTION_TOPIC,
				region,
				itemId,
			}
		}
		case 'lots': {
			const region = asString(data.region)
			const itemId = asString(data.itemId)
			const gameId = asString(data.gameId)
			if (!region || !itemId || !gameId) return null

			const lots = Array.isArray(data.lots)
				? data.lots.map(parseLot).filter((lot): lot is Lot => !!lot)
				: []

			return {
				type: 'lots',
				topic: HOT_AUCTION_TOPIC,
				region,
				itemId,
				gameId,
				observedAt: asString(data.observedAt),
				cachedAt: asString(data.cachedAt),
				ttlMs:
					typeof data.ttlMs === 'number' && data.ttlMs > 0
						? data.ttlMs
						: 15000,
				total:
					typeof data.total === 'number' ? data.total : lots.length,
				lots,
			}
		}
		case 'error': {
			const code = asString(data.code)
			return {
				type: 'error',
				code: (code ?? 'BAD_REQUEST') as HotAuctionErrorMessage['code'],
				message:
					asString(data.message) ??
					code ??
					'Unknown hot-auction error',
			}
		}
		case 'pong':
			return { type: 'pong' }
		default:
			return null
	}
}
