'use client'

import { useTranslations } from 'next-intl'
import { useTheme } from 'next-themes'
import { useMemo } from 'react'
import { Bar } from 'react-chartjs-2'
import { getChartColors } from '@/lib/chart-theme'
import { ChartCard } from './ChartCard'
import type { SquadAgg } from './chart.utils'
import { squadBarOptions } from './chartOptions'

interface SquadKdChartProps {
	squadRows: SquadAgg[]
}

export function SquadKdChart({ squadRows }: SquadKdChartProps) {
	const t = useTranslations()
	const { resolvedTheme } = useTheme()
	const palette = getChartColors().palette
	const data = useMemo(
		() => ({
			labels: squadRows.map((s) => s.name),
			datasets: [
				{
					label: t('clan.charts.kdShort'),
					data: squadRows.map((s) => Number(s.kd.toFixed(2))),
					backgroundColor: palette.chart1,
					borderRadius: 6,
				},
				{
					label: t('clan.charts.kdaShort'),
					data: squadRows.map((s) => Number(s.kda.toFixed(2))),
					backgroundColor: palette.chart2,
					borderRadius: 6,
				},
			],
		}),
		[squadRows, palette, t]
	)
	const options = squadBarOptions()

	return (
		<ChartCard title={t('clan.charts.topSquadsKd')}>
			{squadRows.length === 0 ? (
				<div className="text-foreground flex h-full items-center justify-center text-sm">
					{t('clan.charts.noSquads')}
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
