'use client'

import { Icon } from '@iconify/react'
import { useQuery } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { mtsExtended } from '@/app/fonts'
import { Badge } from '@/components/ui'
import { Button } from '@/components/ui'
import { Card } from '@/components/ui'
import { Skeleton } from '@/components/ui'
import { balanceDiffQueries } from '@/entities/balance'
import type { BalanceItemCategory } from '@/types/balance-diff.type'
import { BalanceItemCard } from './components/BalanceItemCard'

const CATEGORY_ICONS: Record<BalanceItemCategory, string> = {
	weapon: 'lucide:crosshair',
	armor: 'lucide:shield',
	artefact: 'lucide:gem',
	attachment: 'lucide:wrench',
	bag: 'lucide:backpack',
	boost: 'lucide:flask-conical',
	bullet: 'lucide:circle-dot',
	grenade: 'lucide:bomb',
}

const CATEGORY_ORDER: BalanceItemCategory[] = [
	'weapon',
	'armor',
	'artefact',
	'attachment',
	'bag',
	'boost',
	'bullet',
	'grenade',
]

export default function BalanceView() {
	const t = useTranslations()
	const [archiveTs, setArchiveTs] = useState<string | null>(null)

	const { data, isPending } = useQuery(balanceDiffQueries.latest())
	const { data: archived, isPending: isArchivedPending } = useQuery({
		...balanceDiffQueries.archived(archiveTs ?? ''),
		enabled: archiveTs != null,
	})

	const active = archiveTs != null ? archived : data
	const items = active?.items ?? []
	const total = items.length

	const grouped = CATEGORY_ORDER.map((category) => ({
		category,
		items: items.filter((item) => item.category === category),
	})).filter((group) => group.items.length > 0)

	return (
		<div className="flex min-w-0 flex-col gap-7">
			<h1
				className={`${mtsExtended.className} text-[28px] leading-none`}
			>
				{t('balance.title')}
			</h1>

			{archiveTs != null && (
				<Button onClick={() => setArchiveTs(null)} size="sm">
					{t('balance.backToLatest')}
				</Button>
			)}

			{isPending || (archiveTs != null && isArchivedPending) ? (
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<Skeleton className="h-32 w-full" />
					<Skeleton className="h-32 w-full" />
				</div>
			) : total === 0 ? (
				<Card.Root className="flex flex-col items-center gap-2 py-12">
					<Icon
						className="text-muted-foreground text-4xl"
						icon="lucide:check-check"
					/>
					<p className="text-muted-foreground">
						{t('balance.empty')}
					</p>
				</Card.Root>
			) : (
				<div className="space-y-8">
					{grouped.map((group) => (
						<div
							className="flex flex-col gap-3"
							key={group.category}
						>
							<div className="flex items-center gap-2">
								<Icon
									className="text-primary text-xl"
									icon={CATEGORY_ICONS[group.category]}
								/>
								<h2 className="text-xl">
									{t(`balance.categories.${group.category}`)}
								</h2>
								<Badge className="ml-2" variant="secondary">
									{group.items.length}
								</Badge>
							</div>
							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
								{group.items.map((item) => (
									<BalanceItemCard
										item={item}
										key={item.path}
									/>
								))}
							</div>
						</div>
					))}
				</div>
			)}
		</div>
	)
}
