'use client'

import { useTranslations } from 'next-intl'
import { cn } from '@/shared/lib/cn'
import type {
	HotAuctionConnectionStatus,
	HotAuctionSubscriptionState,
} from '@/lib/hot-auction/client'
import type { HotAuctionFreshnessLevel } from '@/lib/hot-auction/freshness'

const DOT_COLORS: Record<HotAuctionFreshnessLevel, string> = {
	fresh: 'bg-success',
	aging: 'bg-warning',
	stale: 'bg-destructive',
	unknown: 'bg-muted-foreground',
}

const TEXT_COLORS: Record<HotAuctionFreshnessLevel, string> = {
	fresh: 'text-success',
	aging: 'text-warning',
	stale: 'text-destructive',
	unknown: 'text-muted-foreground',
}

const FRESHNESS_LABEL: Record<HotAuctionFreshnessLevel, string> = {
	fresh: 'items.auction.live.fresh',
	aging: 'items.auction.live.aging',
	stale: 'items.auction.live.stale',
	unknown: 'items.auction.live.unknown',
}

function formatAge(ageMs: number | null): string | null {
	if (ageMs === null) return null
	const seconds = Math.max(0, Math.round(ageMs / 1000))
	if (seconds < 1) return null
	return String(seconds)
}

export default function HotAuctionStatus({
	status,
	subscription,
	freshness,
	ageMs,
	refreshInSec,
	limit,
}: {
	status: HotAuctionConnectionStatus
	subscription: HotAuctionSubscriptionState | null
	freshness: HotAuctionFreshnessLevel
	ageMs: number | null
	refreshInSec: number | null
	limit: number | null
}) {
	const t = useTranslations()

	const reconnecting = status === 'connecting' || status === 'reconnecting'
	const hasData = !!subscription?.receivedAt
	const level: HotAuctionFreshnessLevel = hasData ? freshness : 'unknown'
	const age = formatAge(ageMs)

	return (
		<div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 px-1 text-xs">
			<span className="flex items-center gap-1.5 font-semibold">
				<span
					className={cn(
						'relative flex size-2 shrink-0 items-center justify-center'
					)}
				>
					<span
						className={cn(
							'absolute size-2 rounded-full',
							DOT_COLORS[level],
							reconnecting && 'animate-ping'
						)}
					/>
					<span
						className={cn(
							'relative size-2 rounded-full',
							DOT_COLORS[level]
						)}
					/>
				</span>
				<span className="text-foreground">
					{t('items.auction.live.title')}
				</span>
			</span>

			<span className={cn('font-semibold', TEXT_COLORS[level])}>
				{reconnecting
					? t('items.auction.live.reconnecting')
					: t(FRESHNESS_LABEL[level])}
			</span>

			{age && (
				<span className="text-muted-foreground font-mono font-semibold tabular-nums">
					{t('items.auction.live.age', { sec: age })}
				</span>
			)}

			{!reconnecting && typeof refreshInSec === 'number' && (
				<span className="text-muted-foreground font-mono font-semibold tabular-nums">
					{t('items.auction.live.next', { sec: refreshInSec })}
				</span>
			)}
		</div>
	)
}
