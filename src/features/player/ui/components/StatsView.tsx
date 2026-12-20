'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { useMemo, useState } from 'react'
import { Badge } from '@/components/app-ui/badge'
import { Button } from '@/components/app-ui/button'
import { Card } from '@/components/app-ui/card'
import Input from '@/components/app-ui/input'
import { getLocale } from '@/lib/getLocale'
import type { Stat, StatCategory } from '@/types/player.type'
import { messageToString } from '@/utils/itemUtils'
import { StatsSection } from './Stats.helper'
import {
	enrichPlayerStats,
	filterPlayerStats,
	groupPlayerStats,
	type PlayerStat,
} from './Stats.utils'
import { CATEGORY_ICONS, CATEGORY_ORDER } from './statCategories'

export default function StatsView({ data }: { data: Stat[] }) {
	const t = useTranslations()
	const locale = getLocale()
	const [query, setQuery] = useState('')
	const [category, setCategory] = useState<StatCategory | undefined>()
	const stats = useMemo(() => enrichPlayerStats(data ?? []), [data])
	const getName = (stat: PlayerStat) =>
		messageToString(stat.meta?.name, locale) || stat.id
	const visibleStats = filterPlayerStats(stats, {
		query,
		category,
		getName,
	})
	const grouped = groupPlayerStats(visibleStats)
	const allGrouped = useMemo(() => groupPlayerStats(stats), [stats])
	const availableCategories = CATEGORY_ORDER.filter(
		(item) => (allGrouped[item]?.length ?? 0) > 0
	)
	const hasFilters = Boolean(query.trim() || category)

	return (
		<Card.Root>
			<Card.Header className="gap-1">
				<div className="flex items-center gap-2">
					<Icon
						className="text-xl"
						icon="lucide:chart-no-axes-column"
					/>
					<h2 className="text-xl font-semibold">
						{t('player.stats.title')}
					</h2>
					<Badge
						className={`font-mono text-xs`}
						variant={'secondary'}
					>
						{t('player.stats.shown', {
							shown: visibleStats.length,
							total: stats.length,
						})}
					</Badge>
				</div>
				<p className="text-muted-foreground text-sm font-semibold">
					{t('player.stats.description')}
				</p>
			</Card.Header>

			<Card.Content className="space-y-5">
				<div className="bg-muted/25 space-y-3 rounded-xl p-3">
					<div className="relative">
						<Icon
							aria-hidden="true"
							className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 z-10 -translate-y-1/2"
							icon="lucide:search"
						/>
						<Input
							aria-label={t('player.stats.search')}
							className="pl-9"
							onChange={(event) => setQuery(event.target.value)}
							placeholder={t('player.stats.search')}
							value={query}
						/>
					</div>
					<div
						aria-label={t('player.stats.category_filter')}
						className="flex flex-wrap gap-2"
						role="group"
					>
						<Button
							aria-pressed={!category}
							className="h-8 gap-2 px-3 font-semibold"
							onClick={() => setCategory(undefined)}
							size="sm"
							variant={!category ? 'primary' : 'outline'}
						>
							{t('player.stats.all')}
							<span className="font-mono">{stats.length}</span>
						</Button>
						{availableCategories.map((item) => (
							<Button
								aria-pressed={category === item}
								className="h-8 gap-2 px-3 font-semibold"
								key={item}
								onClick={() => setCategory(item)}
								size="sm"
								variant={
									category === item ? 'primary' : 'outline'
								}
							>
								<Icon icon={CATEGORY_ICONS[item]} />
								{t(`player.category.${item}`)}
								<span className="font-mono">
									{allGrouped[item]?.length ?? 0}
								</span>
							</Button>
						))}
					</div>
				</div>

				{visibleStats.length > 0 ? (
					<div className="space-y-7">
						{CATEGORY_ORDER.map((item) => (
							<StatsSection
								icon={CATEGORY_ICONS[item]}
								key={item}
								stats={grouped[item] ?? []}
								title={item}
							/>
						))}
					</div>
				) : (
					<div className="flex flex-col items-center gap-3 py-10 text-center">
						<Icon
							className="text-muted-foreground text-4xl"
							icon="lucide:search-x"
						/>
						<div>
							<p>{t('player.stats.empty')}</p>
							<p className="text-muted-foreground text-sm">
								{t('player.stats.empty_hint')}
							</p>
						</div>
						{hasFilters && (
							<Button
								onClick={() => {
									setQuery('')
									setCategory(undefined)
								}}
								variant="outline"
							>
								{t('player.stats.reset')}
							</Button>
						)}
					</div>
				)}
			</Card.Content>
		</Card.Root>
	)
}
