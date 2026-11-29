'use client'

import { useTranslations } from 'next-intl'
import { formatDate } from '@/lib/date'
import type { LotHistory } from '@/types/item.type'
import { formatPrice } from './AuctionChart'
import { AuctionLotsShell, type LotColumn } from './AuctionLotsShell'
import {
	AdditionalDetails,
	hasAdditionalDetails,
	LotRankBadge,
} from './LotDetails'

type Props = {
	data: LotHistory[]
	hasMore?: boolean
	onLoadMore?: () => void
}

export default function AuctionHistoryCards({
	data,
	hasMore,
	onLoadMore,
}: Props) {
	const t = useTranslations()

	const columns: LotColumn<LotHistory>[] = [
		{
			key: 'price',
			label: t('arsenal.table.currentPrice'),
			className: 'font-mono font-semibold text-primary',
			width: '35%',
			render: (lot) => (
				<span className="flex items-center gap-2">
					<span>{formatPrice(lot.price)}</span>
					<LotRankBadge additional={lot.additional} />
				</span>
			),
		},
		{
			key: 'amount',
			label: t('items.auction.amount'),
			align: 'right',
			className: 'tabular-nums',
			width: '20%',
			render: (lot) => lot.amount,
		},
		{
			key: 'date',
			label: t('items.auction.date'),
			align: 'right',
			className: 'text-muted-foreground',
			width: '45%',
			render: (lot) => formatDate(lot.time, 'datetime'),
		},
	]

	return (
		<AuctionLotsShell
			columns={columns}
			data={data}
			hasMore={hasMore}
			onLoadMore={onLoadMore}
			renderDetails={(lot) =>
				hasAdditionalDetails(lot.additional) ? (
					<AdditionalDetails additional={lot.additional} />
				) : null
			}
		/>
	)
}
