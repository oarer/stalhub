'use client'

import { useTranslations } from 'next-intl'
import { useTheme } from 'next-themes'
import { useMemo } from 'react'
import { Bar } from 'react-chartjs-2'
import { getChartColors } from '@/lib/chart-theme'
import { ChartCard } from './ChartCard'
import type { SessionResult } from './chart.utils'
import { resultBarOptions } from './chartOptions'

interface SessionResultsChartProps {
	sessionResults: SessionResult[]
}

export function SessionResultsChart({
	sessionResults,
}: SessionResultsChartProps) {
	const t = useTranslations()
	const { resolvedTheme } = useTheme()
	const palette = getChartColors().palette
	const data = useMemo(
		() => ({
			labels: sessionResults.map((s) => s.label),
			datasets: [
				{
					label: t('clan.charts.victories'),
					data: sessionResults.map((s) =>
						s.victory === 'win' ? 1 : 0
					),
					backgroundColor: palette.success,
					borderRadius: 6,
				},
				{
					label: t('clan.charts.defeats'),
					data: sessionResults.map((s) =>
						s.victory === 'loss' ? 1 : 0
					),
					backgroundColor: palette.destructive,
					borderRadius: 6,
				},
			],
		}),
		[sessionResults, palette, t]
	)
	const options = resultBarOptions()

	return (
		<ChartCard title={t('clan.charts.victoriesByGames')}>
			{sessionResults.length === 0 ? (
				<div className="text-foreground flex h-full items-center justify-center text-sm">
					{t('clan.charts.noGames')}
				</div>
			) : (
				<Bar
					data={data}
					key={resolvedTheme ?? 'light'}
					options={options}
				/>
			)}
		</ChartCard>
	)
}
