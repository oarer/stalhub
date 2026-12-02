'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { memo, useMemo } from 'react'
import { Tabs } from '@/components/ui/Tabs'
import { useBuildStats } from '@/features/calcs/ui/builds/model/components/hooks/useBuildStats'
import {
	AllStatsTabContent,
	StatsTabContent,
} from '@/features/calcs/ui/builds/model/components/stats'
import { useStatDeltas } from '@/features/calcs/ui/builds/model/components/stats/useStatDeltas'

export default memo(function StatsTabs() {
	const {
		sortedStats,
		sortedContainerStats,
		displayNamesMap,
		isPercentMap,
		prime,
		hps,
		stopping,
		speed,
		hasContainer,
		stats,
		containerStats,
		rawAccumulationStats,
		availableReactions,
		selectedReaction,
		thresholdLimits,
	} = useBuildStats()

	const deltaMap = useStatDeltas(stats)

	const derivedStats = useMemo(
		() => ({ prime, hps, stopping, speed }),
		[prime, hps, stopping, speed]
	)
	const derivedDeltaMap = useStatDeltas(derivedStats)

	const t = useTranslations()

	const reactionProps = useMemo(
		() => ({
			availableReactions,
			selectedReaction,
			displayNamesMap,
		}),
		[availableReactions, selectedReaction, displayNamesMap]
	)

	return (
		<Tabs.Root className="w-full" defaultValue="statsAll">
			<Tabs.List className="grid w-full grid-cols-2">
				<Tabs.Trigger value="statsAll">
					<Icon className="text-lg" icon="lucide:bar-chart-3" />
					{t('build.stats.all')}
				</Tabs.Trigger>
				<Tabs.Trigger value="statsCont">
					<Icon className="text-lg" icon="lucide:box" />
					{t('build.stats.container')}
				</Tabs.Trigger>
			</Tabs.List>
			<Tabs.Content value="statsAll">
				<AllStatsTabContent
					deltaMap={deltaMap}
					derivedDeltas={derivedDeltaMap}
					displayNamesMap={displayNamesMap}
					hps={hps}
					isPercentMap={isPercentMap}
					prime={prime}
					rawStats={rawAccumulationStats}
					reactionProps={reactionProps}
					sortedStats={sortedStats}
					speed={speed}
					statsMap={stats}
					stopping={stopping}
					thresholdLimits={thresholdLimits}
				/>
			</Tabs.Content>
			<Tabs.Content value="statsCont">
				<StatsTabContent
					deltaMap={deltaMap}
					derivedDeltas={derivedDeltaMap}
					displayNamesMap={displayNamesMap}
					hasContainer={hasContainer}
					hps={hps}
					isPercentMap={isPercentMap}
					rawStats={rawAccumulationStats}
					reactionProps={reactionProps}
					stats={sortedContainerStats}
					statsMap={containerStats}
					stopping={stopping}
					thresholdLimits={thresholdLimits}
				/>
			</Tabs.Content>
		</Tabs.Root>
	)
})
