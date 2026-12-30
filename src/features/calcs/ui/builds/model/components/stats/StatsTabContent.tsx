'use client'

import { useTranslations } from 'next-intl'
import { type ComponentProps, memo, useMemo } from 'react'
import { Card } from '@/components/app-ui/card'
import { Accordion, Tooltip } from '@/components/ui'
import type { BuildStats } from '../hooks/buildStatsUtils'
import { BUILD_STAT_COLORS } from '../hooks/itemStatsUtils'
import { ReactionSelector } from './ReactionSelector'
import { StatDelta } from './StatDelta'
import { StatRow } from './StatRow'
import { groupStatsByCategory, type StatCategoryGroup } from './statsCategories'

// у холода лимит выше
const ACCUMULATION_THRESHOLDS: { key: string; threshold: number }[] = [
	{
		key: 'stalker.artefact_properties.factor.frost_accumulation',
		threshold: 20,
	},
]
const DEFAULT_ACCUMULATION_THRESHOLD = 10

interface StatCategoryListProps {
	groups: StatCategoryGroup[]
	displayNamesMap: Record<string, string>
	isPercentMap?: Record<string, boolean>
	deltaMap?: Record<string, number>
}

const StatCategoryList = memo(function StatCategoryList({
	groups,
	displayNamesMap,
	isPercentMap,
	deltaMap,
}: StatCategoryListProps) {
	const t = useTranslations()

	const items = useMemo(
		() =>
			groups.map((group) => ({
				key: group.key,
				title: t(`build.stats.categories.${group.key}`),
				content: group.rows.map(([key, val]) => (
					<StatRow
						color={BUILD_STAT_COLORS[key]}
						delta={deltaMap?.[key]}
						isPercent={isPercentMap?.[key]}
						key={key}
						keyName={key}
						name={displayNamesMap[key] ?? key}
						value={val}
					/>
				)),
			})),
		[groups, displayNamesMap, isPercentMap, deltaMap, t]
	)

	const defaultExpandedKeys = useMemo(
		() => groups.map((group) => group.key),
		[groups]
	)

	return (
		<Accordion
			className="flex flex-col gap-1"
			defaultExpandedKeys={defaultExpandedKeys}
			disableEntranceAnimation
			items={items}
			selectionMode="multiple"
			size="sm"
			titleClass="px-0 py-0"
			variant={'ghost'}
		/>
	)
})

function AccumulationWarnings({
	statsMap,
	rawStats,
	displayNamesMap,
	thresholdLimits,
}: {
	statsMap: BuildStats
	rawStats?: BuildStats
	displayNamesMap: Record<string, string>
	thresholdLimits?: Record<string, number>
}) {
	const warnings: { name: string; value: number; limit: number }[] = []
	const t = useTranslations()

	for (const [key, val] of Object.entries(statsMap)) {
		if (!key.includes('accumulation')) continue
		const custom = ACCUMULATION_THRESHOLDS.find((t) => t.key === key)
		const limit =
			thresholdLimits?.[key] ??
			custom?.threshold ??
			DEFAULT_ACCUMULATION_THRESHOLD

		// Лимиты Threshold выражены в сырых единицах
		// (limit = 10 / (1 - innerProtection)), поэтому триггеримся
		// по сырой сумме артефактов и собственного вклада контейнера,
		// а показываем срезанное значение против базового порога
		// (10, для холода 20).
		const raw = rawStats?.[key] ?? val
		if (raw > limit) {
			warnings.push({
				name: displayNamesMap[key] ?? key,
				value: val,
				limit: custom?.threshold ?? DEFAULT_ACCUMULATION_THRESHOLD,
			})
		}
	}

	if (warnings.length === 0) return null

	return (
		<div className="border-primary text-destructive flex flex-col gap-1 border-b pb-2">
			{warnings.map(({ name }) => (
				<p className="text-[13px]" key={name}>
					{name} — {t('build.damaged')}
				</p>
			))}
		</div>
	)
}

interface StatsTabContentProps {
	stats: [string, number][]
	statsMap: BuildStats
	rawStats?: BuildStats
	displayNamesMap: Record<string, string>
	isPercentMap?: Record<string, boolean>
	hasContainer?: boolean
	hps?: number
	stopping?: number
	reactionProps?: ComponentProps<typeof ReactionSelector>
	deltaMap?: Record<string, number>
	derivedDeltas?: Record<string, number>
	thresholdLimits?: Record<string, number>
}

export const StatsTabContent = memo(function StatsTabContent({
	stats,
	statsMap,
	rawStats,
	displayNamesMap,
	isPercentMap,
	hasContainer = true,
	hps,
	stopping,
	reactionProps,
	deltaMap,
	derivedDeltas,
	thresholdLimits,
}: StatsTabContentProps) {
	const t = useTranslations()

	const groups = useMemo(() => groupStatsByCategory(stats), [stats])

	return (
		<Card.Root>
			<Card.Content className="flex flex-col gap-2 text-sm">
				<AccumulationWarnings
					displayNamesMap={displayNamesMap}
					rawStats={rawStats}
					statsMap={statsMap}
					thresholdLimits={thresholdLimits}
				/>
				{reactionProps &&
					reactionProps.availableReactions.length > 0 && (
						<ReactionSelector {...reactionProps} />
					)}
				<div className="flex flex-col gap-2 px-3">
					<div className="flex w-full justify-between">
						<span className="text-[13px]">
							{t('build.stats.regen')}
						</span>
						<span className="flex items-center gap-1.5">
							<StatDelta delta={derivedDeltas?.hps} isPercent />
							<span className="text-primary font-mono">
								{hps}%
							</span>
						</span>
					</div>
					{stopping !== null && (
						<p className="flex justify-between">
							<span className="text-[13px]">
								{t('build.stats.stopping')}
							</span>
							<span className="flex items-center gap-1.5">
								<StatDelta
									delta={derivedDeltas?.stopping}
									isPercent
								/>
								<span className="text-primary font-mono">
									{stopping}%
								</span>
							</span>
						</p>
					)}
				</div>
				<div className="border-border flex flex-col gap-2 border-t pt-2">
					{stats.length === 0 ? (
						<p className="text-foreground">
							{hasContainer
								? t('build.stats.no_stats')
								: t('build.stats.no_container')}
						</p>
					) : (
						<StatCategoryList
							deltaMap={deltaMap}
							displayNamesMap={displayNamesMap}
							groups={groups}
							isPercentMap={isPercentMap}
						/>
					)}
				</div>
			</Card.Content>
		</Card.Root>
	)
})

interface AllStatsTabContentProps {
	prime?: number
	hps?: number
	stopping?: number
	speed?: number
	sortedStats: [string, number][]
	statsMap: BuildStats
	rawStats?: BuildStats
	displayNamesMap: Record<string, string>
	isPercentMap?: Record<string, boolean>
	reactionProps?: ComponentProps<typeof ReactionSelector>
	deltaMap?: Record<string, number>
	derivedDeltas?: Record<string, number>
	thresholdLimits?: Record<string, number>
}

export const AllStatsTabContent = memo(function AllStatsTabContent({
	prime = 100,
	hps,
	stopping,
	sortedStats,
	statsMap,
	rawStats,
	speed,
	displayNamesMap,
	isPercentMap,
	reactionProps,
	deltaMap,
	derivedDeltas,
	thresholdLimits,
}: AllStatsTabContentProps) {
	const t = useTranslations()

	const groups = useMemo(
		() => groupStatsByCategory(sortedStats),
		[sortedStats]
	)

	return (
		<Card.Root>
			<Card.Content className="flex flex-col gap-2 text-sm">
				<AccumulationWarnings
					displayNamesMap={displayNamesMap}
					rawStats={rawStats}
					statsMap={statsMap}
					thresholdLimits={thresholdLimits}
				/>
				{reactionProps &&
					reactionProps.availableReactions.length > 0 && (
						<ReactionSelector {...reactionProps} />
					)}
				<div className="flex flex-col gap-2 px-3">
					{prime && (
						<p className="flex justify-between">
							<span className="text-[13px]">
								{t('build.stats.prime')}
							</span>
							<span className="flex items-center gap-1.5">
								<StatDelta delta={derivedDeltas?.prime} />
								<span className="text-primary font-mono">
									{prime}
								</span>
							</span>
						</p>
					)}
					{hps && (
						<Tooltip.Root>
							<Tooltip.Trigger asChild>
								<div className="flex w-full justify-between">
									<span className="text-[13px]">
										{t('build.stats.regen')}
									</span>
									<span className="flex items-center gap-1.5">
										<StatDelta
											delta={derivedDeltas?.hps}
											isPercent
										/>
										<span className="text-primary font-mono">
											{hps}%
										</span>
									</span>
								</div>
							</Tooltip.Trigger>
							<Tooltip.Content>
								{t('build.stats.hps')}:{' '}
								<span>
									{(prime * (hps / 100)).toFixed(2)}
								</span>
							</Tooltip.Content>
						</Tooltip.Root>
					)}
					{stopping !== null && (
						<p className="flex justify-between">
							<span className="text-[13px]">
								{t('build.stats.stopping')}
							</span>
							<span className="flex items-center gap-1.5">
								<StatDelta
									delta={derivedDeltas?.stopping}
									isPercent
								/>
								<span className="text-primary font-mono">
									{stopping}%
								</span>
							</span>
						</p>
					)}
					{speed !== null && (
						<p className="flex justify-between">
							<span className="text-[13px]">
								{t('build.stats.speed')}
							</span>
							<span className="flex items-center gap-1.5">
								<StatDelta
									delta={derivedDeltas?.speed}
									isPercent
								/>
								<span className="text-primary font-mono">
									{speed}%
								</span>
							</span>
						</p>
					)}
				</div>
				<div className="border-border flex flex-col gap-2 border-t pt-2">
					{sortedStats.length === 0 ? (
						<p className="text-foreground">
							{t('build.stats.no_stats')}
						</p>
					) : (
						<StatCategoryList
							deltaMap={deltaMap}
							displayNamesMap={displayNamesMap}
							groups={groups}
							isPercentMap={isPercentMap}
						/>
					)}
				</div>
			</Card.Content>
		</Card.Root>
	)
})
