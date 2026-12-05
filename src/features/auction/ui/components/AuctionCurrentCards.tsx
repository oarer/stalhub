'use client'

import { useTranslations } from 'next-intl'
import type { Lot } from '@/entities/items'
import { formatDate } from '@/lib/date'
import { getLotPrice } from '../../lib/auction-sort'
import { formatPrice } from './AuctionChart'
import { AuctionLotsShell, type LotColumn } from './AuctionLotsShell'
import {
	AdditionalDetails,
	hasAdditionalDetails,
	LotRankBadge,
} from './LotDetails'

type Props = {
	data: Lot[]
	hasMore?: boolean
	onLoadMore?: () => void
}

export default function AuctionCurrentCards({
	data,
	hasMore,
	onLoadMore,
}: Props) {
	const t = useTranslations()

	const columns: LotColumn<Lot>[] = [
		{
			key: 'price',
			label: t('items.auction.sort_price'),
			className: 'font-mono font-semibold text-primary',
			width: '20%',
			render: (lot) => (
				<span className="flex items-center gap-2">
					<span>{formatPrice(getLotPrice(lot))}</span>
					<LotRankBadge additional={lot.additional} />
				</span>
			),
		},
		{
			key: 'start',
			label: t('items.auction.startPrice'),
			align: 'right',
			className: 'tabular-nums',
			width: '15%',
			render: (lot) =>
				lot.startPrice !== 0 ? formatPrice(lot.startPrice) : '—',
		},
		{
			key: 'buyout',
			label: t('items.auction.buyout'),
			align: 'right',
			className: 'tabular-nums',
			width: '15%',
			render: (lot) =>
				lot.buyoutPrice != null ? formatPrice(lot.buyoutPrice) : '—',
		},
		{
			key: 'amount',
			label: t('items.auction.amount'),
			align: 'right',
			className: 'tabular-nums',
			width: '10%',
			render: (lot) => lot.amount,
		},
		{
			key: 'listDate',
			label: t('items.auction.listDate'),
			className: 'text-muted-foreground',
			width: '20%',
			render: (lot) => formatDate(lot.startTime, 'datetime'),
		},
		{
			key: 'endDate',
			label: t('items.auction.endDate'),
			className: 'text-muted-foreground',
			width: '20%',
			render: (lot) => formatDate(lot.endTime, 'datetime'),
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
