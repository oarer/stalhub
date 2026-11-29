'use client'

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import {
	type HotAuctionConnectionStatus,
	type HotAuctionSnapshot,
	type HotAuctionSubscriptionState,
	hotAuctionClient,
	hotAuctionSubscriptionKey,
} from '@/lib/hot-auction/client'
import {
	computeFreshness,
	type HotAuctionFreshnessLevel,
	secondsUntilRefresh,
} from '@/lib/hot-auction/freshness'
import type { HotAuctionRegion } from '@/types/hot-auction.type'

export const HOT_AUCTION_SERVER_SNAPSHOT: HotAuctionSnapshot = {
	status: 'idle',
	attempt: 0,
	limits: null,
	subscriptions: {},
}

export function useHotAuctionSnapshot(): HotAuctionSnapshot {
	return useSyncExternalStore(
		hotAuctionClient.subscribeStore,
		hotAuctionClient.getSnapshot,
		() => HOT_AUCTION_SERVER_SNAPSHOT
	)
}

export interface HotAuctionLotsResult {
	supported: boolean
	isLive: boolean
	subscription: HotAuctionSubscriptionState | null
	status: HotAuctionConnectionStatus
	limits: HotAuctionSnapshot['limits']
	freshness: HotAuctionFreshnessLevel
	ageMs: number | null
	refreshInSec: number | null
	notFound: boolean
	limitExceeded: boolean
	upstreamError: boolean
	disabled: boolean
	visible: boolean
}

export function useHotAuctionLots({
	itemId,
	region,
	enabled = true,
}: {
	itemId: string
	region: HotAuctionRegion
	enabled?: boolean
}): HotAuctionLotsResult {
	const [mounted, setMounted] = useState(false)

	useEffect(() => {
		setMounted(true)
	}, [])

	const supported = mounted && enabled
	const snapshot = useHotAuctionSnapshot()

	useEffect(() => {
		if (!supported) return
		return hotAuctionClient.subscribe({ itemId, region })
	}, [supported, itemId, region])

	const subscription =
		snapshot.subscriptions[hotAuctionSubscriptionKey(region, itemId)] ??
		null

	const [now, setNow] = useState(() => Date.now())

	useEffect(() => {
		if (!subscription?.receivedAt) return
		const timer = setInterval(() => setNow(Date.now()), 1000)
		return () => clearInterval(timer)
	}, [subscription?.receivedAt])

	const { level, ageMs } = useMemo(
		() =>
			computeFreshness({
				now,
				receivedAt: subscription?.receivedAt,
				ttlMs: subscription?.ttlMs,
			}),
		[now, subscription?.receivedAt, subscription?.ttlMs]
	)

	const refreshInSec = useMemo(
		() =>
			secondsUntilRefresh({
				now,
				receivedAt: subscription?.receivedAt,
				ttlMs: subscription?.ttlMs,
			}),
		[now, subscription?.receivedAt, subscription?.ttlMs]
	)

	const errorCode = subscription?.error?.code

	return {
		supported,
		isLive: supported && subscription?.receivedAt != null,
		subscription,
		status: snapshot.status,
		limits: snapshot.limits,
		freshness: level,
		ageMs,
		refreshInSec,
		notFound: errorCode === 'ITEM_NOT_FOUND',
		limitExceeded: errorCode === 'LIMIT_EXCEEDED',
		upstreamError: errorCode === 'UPSTREAM_ERROR',
		disabled: errorCode === 'DISABLED',
		visible:
			supported &&
			errorCode !== 'DISABLED' &&
			(subscription?.receivedAt != null ||
				(errorCode != null && errorCode !== 'ITEM_NOT_FOUND')),
	}
}
