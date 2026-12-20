'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { useMemo } from 'react'
import type { Lot, LotHistory } from '@/entities/items'
import { cn } from '@/shared/lib/cn'
import { formatPrice } from './AuctionChart'

type Props = {
	current: Lot[]
	history: LotHistory[]
}

type SummaryItem = {
	key: string
	icon: string
	label: string
	value: string
	accent?: boolean
}

function minValue(values: number[]): number | null {
	const filtered = values.filter(
		(value) => Number.isFinite(value) && value > 0
	)
	return filtered.length ? Math.min(...filtered) : null
}

export default function AuctionSummary({ current, history }: Props) {
	const t = useTranslations()

	const summary = useMemo<SummaryItem[]>(() => {
		const currentPrices = current
			.map((lot) => lot.currentPrice ?? lot.startPrice)
			.filter((price): price is number => typeof price === 'number')
		const buyouts = current
			.map((lot) => lot.buyoutPrice)
			.filter((price): price is number => typeof price === 'number')

		const lastSale = history.reduce<LotHistory | null>((latest, sale) => {
			if (!latest) return sale
			return new Date(sale.time).getTime() >
				new Date(latest.time).getTime()
				? sale
				: latest
		}, null)

		const minCurrent = minValue(currentPrices)
		const minBuyout = minValue(buyouts)

		return [
			{
				key: 'lots',
				icon: 'lucide:layers',
				label: t('items.auction.summary.currentLots'),
				value: String(current.length),
			},
			{
				key: 'minCurrent',
				icon: 'lucide:trending-down',
				label: t('items.auction.summary.minCurrent'),
				value: minCurrent === null ? '—' : formatPrice(minCurrent),
				accent: true,
			},
			{
				key: 'minBuyout',
				icon: 'lucide:shopping-cart',
				label: t('items.auction.summary.minBuyout'),
				value: minBuyout === null ? '—' : formatPrice(minBuyout),
			},
			{
				key: 'lastSale',
				icon: 'lucide:history',
				label: t('items.auction.summary.lastSale'),
				value: lastSale ? formatPrice(lastSale.price) : '—',
			},
		]
	}, [current, history, t])

	return (
		<div className="border-primary/15 bg-primary/10 grid grid-cols-2 gap-px border-t sm:grid-cols-4">
			{summary.map((item) => (
				<div
					className="bg-card/80 flex min-w-0 flex-col gap-1 px-3 py-2.5 sm:px-4"
					key={item.key}
				>
					<div className="text-muted-foreground flex min-w-0 items-center gap-1.5 text-[11px] font-semibold">
						<Icon
							className="text-primary/70 size-3.5 shrink-0"
							icon={item.icon}
						/>
						<span className="truncate">{item.label}</span>
					</div>
					<span
						className={cn(
							'text-foreground font-mono text-lg font-bold tabular-nums sm:text-xl',
							item.accent && 'text-primary'
						)}
					>
						{item.value}
					</span>
				</div>
			))}
		</div>
	)
}
