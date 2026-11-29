'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Combobox } from '@/components/ui/Combobox'
import { Switch } from '@/components/ui/Switch'
import { Tooltip } from '@/components/ui/Tooltip'
import { cn } from '@/lib/cn'
import { formatDate } from '@/lib/date'

export const AUCTION_AUTO_REFRESH_MIN_SEC = 10
export const AUCTION_AUTO_REFRESH_MAX_SEC = 300

export type AuctionUpdateMode = 'ws' | 'rest'

export function clampAutoRefreshInterval(sec: number): number {
	if (!Number.isFinite(sec)) return 30
	return Math.min(
		AUCTION_AUTO_REFRESH_MAX_SEC,
		Math.max(AUCTION_AUTO_REFRESH_MIN_SEC, Math.round(sec))
	)
}

const PRESETS = [15, 30, 60, 120, 300]

type Props = {
	enabled: boolean
	onEnabledChange: (enabled: boolean) => void
	intervalSec: number
	onIntervalChange: (sec: number) => void
	onRefresh: () => void
	isFetching?: boolean
	lastUpdatedAt?: number
	live?: boolean
	updateMode: AuctionUpdateMode
	onUpdateModeChange: (mode: AuctionUpdateMode) => void
}

export default function AuctionAutoRefresh({
	enabled,
	onEnabledChange,
	intervalSec,
	onIntervalChange,
	onRefresh,
	isFetching = false,
	lastUpdatedAt,
	live = false,
	updateMode,
	onUpdateModeChange,
}: Props) {
	const t = useTranslations()
	const clamped = clampAutoRefreshInterval(intervalSec)
	const [secondsLeft, setSecondsLeft] = useState(clamped)
	const isWs = updateMode === 'ws'

	useEffect(() => {
		setSecondsLeft(clamped)
	}, [clamped])

	useEffect(() => {
		if (!enabled || isFetching || live || secondsLeft <= 0) return
		const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000)
		return () => clearTimeout(timer)
	}, [enabled, isFetching, live, secondsLeft])

	const secShort = t('items.auction.secondsShort')
	const minShort = t('items.auction.minutesShort')
	const intervalLabel =
		clamped < 60 ? `${clamped} ${secShort}` : `${clamped / 60} ${minShort}`

	const intervalOptions = useMemo(() => {
		const values = PRESETS.includes(clamped)
			? PRESETS
			: [...PRESETS, clamped].sort((a, b) => a - b)
		return values.map((v) => ({
			value: String(v),
			label: v < 60 ? `${v} ${secShort}` : `${v / 60} ${minShort}`,
		}))
	}, [clamped, secShort, minShort])

	return (
		<div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center">
			<div className="flex min-w-0 items-center gap-3">

				{!live && (
					<Switch
						checked={enabled}
						className="ms-1 shrink-0"
						onCheckedChange={onEnabledChange}
					/>
				)}
			</div>

			<div className="flex flex-wrap items-center gap-2 sm:ms-auto">
				<div
					aria-label={t('items.auction.updateMode')}
					className="bg-background/50 ring-primary/15 flex items-center gap-0.5 rounded-lg p-0.5 ring-1 max-sm:flex-1"
					role="group"
					title={t('items.auction.updateModeHint')}
				>
					<button
						aria-pressed={isWs}
						className={cn(
							'flex cursor-pointer items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-[11px] font-semibold transition-colors max-sm:flex-1 sm:px-2.5 sm:text-xs',
							isWs
								? 'bg-primary/20 text-foreground shadow-sm'
								: 'text-muted-foreground hover:text-foreground'
						)}
						onClick={() => onUpdateModeChange('ws')}
						type="button"
					>
						<Icon className="size-3.5" icon="lucide:radio-tower" />
						{t('items.auction.live.title')}
					</button>
					<button
						aria-pressed={!isWs}
						className={cn(
							'flex cursor-pointer items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-[11px] font-semibold transition-colors max-sm:flex-1 sm:px-2.5 sm:text-xs',
							!isWs
								? 'bg-primary/20 text-foreground shadow-sm'
								: 'text-muted-foreground hover:text-foreground'
						)}
						onClick={() => onUpdateModeChange('rest')}
						type="button"
					>
						<Icon className="size-3.5" icon="lucide:refresh-cw" />
						{t('items.auction.updateModeRest')}
					</button>
				</div>

				<span
					className="text-muted-foreground bg-background/40 ring-primary/10 hidden items-center gap-1.5 rounded-lg px-2.5 py-2 font-mono text-xs font-semibold tabular-nums ring-1 md:inline-flex"
					title={
						lastUpdatedAt
							? t('items.auction.lastUpdate', {
									time: formatDate(lastUpdatedAt, 'time'),
								})
							: undefined
					}
				>
					<Icon className="size-3.5" icon="lucide:clock-3" />
					{lastUpdatedAt ? formatDate(lastUpdatedAt, 'time') : '—'}
				</span>

				{!live && (
					<div className="flex min-w-0 flex-1 items-center gap-2 sm:flex-none">
						<Combobox
							className="min-w-0 flex-1 sm:w-32 sm:flex-none"
							disabled={!enabled}
							onValueChange={(v) =>
								onIntervalChange(
									clampAutoRefreshInterval(Number(v))
								)
							}
							options={intervalOptions}
							translateOptions={false}
							value={String(clamped)}
						/>

						<Tooltip.Root className="shrink-0" position="top">
							<Tooltip.Trigger asChild>
								<Button
									aria-label={t('items.auction.refreshNow')}
									className="size-9 shrink-0 px-0"
									loading={isFetching}
									onClick={onRefresh}
									variant="outline"
								>
									{!isFetching && (
										<Icon
											className="text-base"
											icon="lucide:refresh-cw"
										/>
									)}
								</Button>
							</Tooltip.Trigger>
							<Tooltip.Content>
								{t('items.auction.refreshNow')}
							</Tooltip.Content>
						</Tooltip.Root>
					</div>
				)}
			</div>
		</div>
	)
}
