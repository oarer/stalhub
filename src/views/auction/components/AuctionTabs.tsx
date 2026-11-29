'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { Card } from '@/components/ui/Card'
import { Tabs } from '@/components/ui/Tabs'
import type { HotAuctionLotsResult } from '@/hooks/useHotAuctionLots'
import type { Lot, LotHistory } from '@/types/item.type'
import AuctionAutoRefresh, {
	type AuctionUpdateMode,
} from './AuctionAutoRefresh'
import AuctionCurrent from './AuctionCurrent'
import AuctionCurrentCards from './AuctionCurrentCards'
import AuctionHistory from './AuctionHistory'
import AuctionHistoryCards from './AuctionHistoryCards'
import HotAuctionBanner from './HotAuctionBanner'

type Props = {
	auctionHistory: LotHistory[]
	auctionCurrent: Lot[]
	historyHasMore: boolean
	currentHasMore: boolean
	onHistoryLoadMore: () => void
	onCurrentLoadMore: () => void
	autoRefreshEnabled?: boolean
	onAutoRefreshEnabledChange?: (enabled: boolean) => void
	autoRefreshIntervalSec?: number
	onAutoRefreshIntervalChange?: (sec: number) => void
	onManualRefresh?: () => void
	isRefreshing?: boolean
	lastUpdatedAt?: number
	live?: HotAuctionLotsResult
	updateMode: AuctionUpdateMode
	onUpdateModeChange: (mode: AuctionUpdateMode) => void
}

export default function AuctionTabs({
	auctionHistory,
	auctionCurrent,
	historyHasMore,
	currentHasMore,
	onHistoryLoadMore,
	onCurrentLoadMore,
	autoRefreshEnabled = false,
	onAutoRefreshEnabledChange,
	autoRefreshIntervalSec = 30,
	onAutoRefreshIntervalChange,
	onManualRefresh,
	isRefreshing = false,
	lastUpdatedAt,
	live,
	updateMode,
	onUpdateModeChange,
}: Props) {
	const t = useTranslations()

	const liveLimit = live?.supported
		? (live.limits?.hotAuctionItems ?? null)
		: null

	return (
		<div className="flex w-full flex-col gap-3">
			{(live?.visible ||
				(onAutoRefreshEnabledChange &&
					onAutoRefreshIntervalChange &&
					onManualRefresh)) && (
				<Card.Root className="gap-2 px-3 py-2.5">
					<div className="flex flex-col gap-2 xl:flex-row xl:items-center">
						{live?.visible && (
							<div className="min-w-0 flex-1">
								<HotAuctionBanner
									limit={liveLimit}
									live={live}
								/>
							</div>
						)}
						{onAutoRefreshEnabledChange &&
							onAutoRefreshIntervalChange &&
							onManualRefresh && (
								<AuctionAutoRefresh
									enabled={autoRefreshEnabled}
									intervalSec={autoRefreshIntervalSec}
									isFetching={isRefreshing}
									lastUpdatedAt={lastUpdatedAt}
									live={live?.isLive ?? false}
									onEnabledChange={onAutoRefreshEnabledChange}
									onIntervalChange={
										onAutoRefreshIntervalChange
									}
									onRefresh={onManualRefresh}
									onUpdateModeChange={onUpdateModeChange}
									updateMode={updateMode}
								/>
							)}
					</div>
				</Card.Root>
			)}

			<Tabs.Root className="w-full" defaultValue="current">
				<Tabs.List className="grid w-full grid-cols-2 gap-2 sm:grid-cols-3">
					<Tabs.Trigger
						className="gap-1.5 px-1.5 text-[11px] whitespace-nowrap sm:gap-2 sm:px-2 sm:text-base"
						value="current"
					>
						<Icon
							className="text-lg max-sm:text-base"
							icon="lucide:landmark"
						/>
						{t('items.auction.current')}
						<CountBadge value={auctionCurrent.length} />
					</Tabs.Trigger>

					<Tabs.Trigger
						className="gap-1.5 px-1.5 text-[11px] whitespace-nowrap sm:gap-2 sm:px-2 sm:text-base"
						value="history"
					>
						<Icon
							className="text-lg max-sm:text-base"
							icon="lucide:book-open-text"
						/>
						{t('items.auction.history')}
						<CountBadge value={auctionHistory.length} />
					</Tabs.Trigger>

					<Tabs.Trigger
						className="col-span-2 gap-1.5 px-1.5 text-[11px] whitespace-nowrap sm:col-span-1 sm:gap-2 sm:px-2 sm:text-base"
						value="charts"
					>
						<Icon
							className="text-lg max-sm:text-base"
							icon="lucide:chart-scatter"
						/>
						{t('items.auction.charts')}
					</Tabs.Trigger>
				</Tabs.List>

				<Tabs.Content value="current">
					<AuctionCurrentCards
						data={auctionCurrent}
						hasMore={currentHasMore}
						onLoadMore={onCurrentLoadMore}
					/>
				</Tabs.Content>

				<Tabs.Content value="history">
					<AuctionHistoryCards
						data={auctionHistory}
						hasMore={historyHasMore}
						onLoadMore={onHistoryLoadMore}
					/>
				</Tabs.Content>

				<Tabs.Content value="charts">
					<div className="flex flex-col gap-4">
						<section className="flex flex-col gap-2">
							<h3 className="text-foreground flex items-center gap-2 text-sm font-semibold">
								<Icon
									className="text-primary text-lg"
									icon="lucide:landmark"
								/>
								{t('items.auction.current')}
							</h3>
							<AuctionCurrent data={auctionCurrent} />
						</section>

						<section className="flex flex-col gap-2">
							<h3 className="text-foreground flex items-center gap-2 text-sm font-semibold">
								<Icon
									className="text-primary text-lg"
									icon="lucide:book-open-text"
								/>
								{t('items.auction.history')}
							</h3>
							<AuctionHistory data={auctionHistory} />
						</section>
					</div>
				</Tabs.Content>
			</Tabs.Root>
		</div>
	)
}

function CountBadge({ value }: { value: number }) {
	if (value <= 0) return null

	return (
		<span className="bg-primary/15 text-primary rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums sm:text-[11px]">
			{value}
		</span>
	)
}
