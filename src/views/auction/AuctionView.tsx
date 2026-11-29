'use client'

import {
	useSuspenseInfiniteQuery,
	useSuspenseQuery,
} from '@tanstack/react-query'
import { useEffect, useMemo, useState } from 'react'
import { Card } from '@/components/ui/Card'
import { useHotAuctionLots } from '@/hooks/useHotAuctionLots'
import { auctionQueries } from '@/queries/auction/auction.queries'
import { itemQueries } from '@/queries/item/item.queries'
import {
	type AuctionUpdateMode,
	clampAutoRefreshInterval,
} from './components/AuctionAutoRefresh'
import AuctionHeader from './components/AuctionHeader'
import AuctionSummary from './components/AuctionSummary'
import AuctionTabs from './components/AuctionTabs'

const AUTO_REFRESH_ENABLED_KEY = 'auction:autoRefresh:enabled'
const AUTO_REFRESH_INTERVAL_KEY = 'auction:autoRefresh:interval'
const UPDATE_MODE_KEY = 'auction:updateMode'

type AuctionViewProps = {
	path: string[]
	id: string
	githubUrl: string
	uno?: boolean
}

export default function AuctionView({
	path,
	id,
	githubUrl,
	uno = false,
}: AuctionViewProps) {
	const [autoRefreshEnabled, setAutoRefreshEnabled] = useState(false)
	const [autoRefreshIntervalSec, setAutoRefreshIntervalSec] = useState(30)
	const [updateMode, setUpdateMode] = useState<AuctionUpdateMode>('ws')

	useEffect(() => {
		try {
			const storedEnabled = localStorage.getItem(AUTO_REFRESH_ENABLED_KEY)
			if (storedEnabled !== null) {
				setAutoRefreshEnabled(storedEnabled === '1')
			}
			const storedInterval = localStorage.getItem(
				AUTO_REFRESH_INTERVAL_KEY
			)
			if (storedInterval !== null) {
				setAutoRefreshIntervalSec(
					clampAutoRefreshInterval(Number(storedInterval))
				)
			}
			const storedMode = localStorage.getItem(UPDATE_MODE_KEY)
			if (storedMode === 'ws' || storedMode === 'rest') {
				setUpdateMode(storedMode)
			}
		} catch {
			// ignore storage errors
		}
	}, [])

	const handleAutoRefreshEnabledChange = (enabled: boolean) => {
		setAutoRefreshEnabled(enabled)
		try {
			localStorage.setItem(AUTO_REFRESH_ENABLED_KEY, enabled ? '1' : '0')
		} catch {
			// ignore storage errors
		}
	}

	const handleAutoRefreshIntervalChange = (sec: number) => {
		const clamped = clampAutoRefreshInterval(sec)
		setAutoRefreshIntervalSec(clamped)
		try {
			localStorage.setItem(AUTO_REFRESH_INTERVAL_KEY, String(clamped))
		} catch {
			// ignore storage errors
		}
	}

	const handleUpdateModeChange = (mode: AuctionUpdateMode) => {
		setUpdateMode(mode)
		try {
			localStorage.setItem(UPDATE_MODE_KEY, mode)
		} catch {
			// ignore storage errors
		}
	}

	const { data: item } = useSuspenseQuery(itemQueries.byGithubUrl(githubUrl))

	const live = useHotAuctionLots({
		itemId: id,
		region: 'ru',
		enabled: updateMode === 'ws',
	})

	const usingLive = updateMode === 'ws' && live.isLive

	const {
		data: auctionHistoryInfinite,
		hasNextPage: historyHasNextPage,
		fetchNextPage: fetchHistoryNextPage,
		refetch: refetchHistory,
		isFetching: isFetchingHistory,
		dataUpdatedAt: historyUpdatedAt,
	} = useSuspenseInfiniteQuery({
		...auctionQueries.historyInfinite({
			id,
			limit: 50,
			uno,
		}),
		refetchInterval:
			autoRefreshEnabled && !usingLive
				? clampAutoRefreshInterval(autoRefreshIntervalSec) * 1000
				: undefined,
		refetchIntervalInBackground: false,
	})

	const {
		data: auctionCurrentInfinite,
		hasNextPage: currentHasNextPage,
		fetchNextPage: fetchCurrentNextPage,
		refetch: refetchCurrent,
		isFetching: isFetchingCurrent,
		dataUpdatedAt: currentUpdatedAt,
	} = useSuspenseInfiniteQuery({
		...auctionQueries.lotsInfinite({
			id,
			limit: 50,
			uno,
		}),
		refetchInterval:
			autoRefreshEnabled && !usingLive
				? clampAutoRefreshInterval(autoRefreshIntervalSec) * 1000
				: undefined,
		refetchIntervalInBackground: false,
	})

	const isRefreshing = isFetchingHistory || isFetchingCurrent
	const lastUpdatedAt = Math.max(
		historyUpdatedAt,
		usingLive
			? (live.subscription?.receivedAt ?? currentUpdatedAt)
			: currentUpdatedAt
	)

	const handleManualRefresh = () => {
		if (usingLive) return
		void Promise.all([refetchHistory(), refetchCurrent()])
	}

	useEffect(() => {
		if (updateMode !== 'rest') return
		void Promise.allSettled([refetchHistory(), refetchCurrent()])
	}, [updateMode, refetchHistory, refetchCurrent])

	const liveLots = usingLive ? (live.subscription?.lots ?? null) : null

	const auctionCurrent = useMemo(() => {
		if (liveLots) return liveLots
		return auctionCurrentInfinite.pages.flatMap((page) => page.lots)
	}, [auctionCurrentInfinite.pages, liveLots])

	const auctionHistory = useMemo(
		() => auctionHistoryInfinite.pages.flatMap((page) => page.prices),
		[auctionHistoryInfinite.pages]
	)

	return (
		<section className="mx-auto flex max-w-360 flex-col gap-4 px-4 pt-32 pb-12 md:px-8 lg:pt-36">
			<Card.Root className="relative gap-0 overflow-hidden p-0">
				<AuctionHeader item={item} path={path} />

				<AuctionSummary
					current={auctionCurrent}
					history={auctionHistory}
				/>
			</Card.Root>

			<AuctionTabs
				auctionCurrent={auctionCurrent}
				auctionHistory={auctionHistory}
				autoRefreshEnabled={autoRefreshEnabled}
				autoRefreshIntervalSec={autoRefreshIntervalSec}
				currentHasMore={usingLive ? false : currentHasNextPage}
				historyHasMore={historyHasNextPage}
				isRefreshing={isRefreshing}
				lastUpdatedAt={lastUpdatedAt}
				live={live}
				onAutoRefreshEnabledChange={handleAutoRefreshEnabledChange}
				onAutoRefreshIntervalChange={handleAutoRefreshIntervalChange}
				onCurrentLoadMore={fetchCurrentNextPage}
				onHistoryLoadMore={fetchHistoryNextPage}
				onManualRefresh={handleManualRefresh}
				onUpdateModeChange={handleUpdateModeChange}
				updateMode={updateMode}
			/>
		</section>
	)
}
