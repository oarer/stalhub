'use client'

import { useTranslations } from 'next-intl'
import { Alert } from '@/components/app-ui/alert'
import type { HotAuctionLotsResult } from '@/hooks/useHotAuctionLots'
import HotAuctionStatus from './HotAuctionStatus'

export default function HotAuctionBanner({
	live,
	limit,
}: {
	live: HotAuctionLotsResult
	limit: number | null
}) {
	const t = useTranslations()

	if (!live.supported) return null

	if (live.limitExceeded) {
		return (
			<Alert.Root variant="warning">
				<Alert.Description>
					{t('items.auction.live.limitExceeded', {
						count: limit ?? 0,
					})}
				</Alert.Description>
			</Alert.Root>
		)
	}

	if (live.notFound || (!live.subscription && !live.upstreamError)) {
		return null
	}

	if (live.upstreamError && !live.subscription?.receivedAt) {
		return (
			<Alert.Root variant="destructive">
				<Alert.Description>
					{t('items.auction.live.upstreamError')}
				</Alert.Description>
			</Alert.Root>
		)
	}

	return (
		<div className="flex flex-col gap-1">
			<HotAuctionStatus
				ageMs={live.ageMs}
				freshness={live.freshness}
				limit={limit}
				refreshInSec={live.refreshInSec}
				status={live.status}
				subscription={live.subscription}
			/>
			{live.upstreamError && (
				<p className="text-warning px-1 text-xs">
					{t('items.auction.live.upstreamStale')}
				</p>
			)}
		</div>
	)
}
