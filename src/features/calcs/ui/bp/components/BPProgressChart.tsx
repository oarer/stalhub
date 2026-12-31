'use client'

import {
	CategoryScale,
	type ChartData,
	Chart as ChartJS,
	type ChartOptions,
	Filler,
	Legend,
	LinearScale,
	LineElement,
	PointElement,
	Tooltip,
	type TooltipItem,
} from 'chart.js'
import { useTheme } from 'next-themes'
import { useMemo } from 'react'
import { Line } from 'react-chartjs-2'
import {
	getBaseLineOptions,
	getChartColors,
	withChartAlpha,
} from '@/lib/chart-theme'
import type { BPSimResult } from '../utils/bp'

ChartJS.register(
	CategoryScale,
	LinearScale,
	PointElement,
	LineElement,
	Tooltip,
	Legend,
	Filler
)

const shortDate = (iso: string) =>
	new Date(`${iso}T12:00:00`).toLocaleDateString('ru-RU', {
		day: 'numeric',
		month: 'short',
	})

export function BPProgressChart({ sim }: { sim: BPSimResult }) {
	const { resolvedTheme } = useTheme()
	const labels = useMemo(() => sim.days.map((d) => d.date), [sim])
	const colors = getChartColors()
	const palette = colors.palette

	const data = useMemo((): ChartData<'line'> => {
		return {
			labels,
			datasets: [
				{
					label: 'level',
					data: sim.days.map((d) => d.level),
					borderColor: palette.chart1,
					backgroundColor: (context: {
						chart: {
							ctx: CanvasRenderingContext2D
							chartArea?: { top: number; bottom: number }
						}
					}) => {
						const { ctx, chartArea } = context.chart
						if (!chartArea) {
							return withChartAlpha(palette.chart1, 0.2)
						}
						const gradient = ctx.createLinearGradient(
							0,
							chartArea.top,
							0,
							chartArea.bottom
						)
						gradient.addColorStop(
							0,
							withChartAlpha(palette.chart1, 0.3)
						)
						gradient.addColorStop(
							1,
							withChartAlpha(palette.chart1, 0.02)
						)
						return gradient
					},
					borderWidth: 2.5,
					pointRadius: 0,
					pointHitRadius: 8,
					pointHoverRadius: 5,
					pointHoverBorderWidth: 2,
					pointHoverBorderColor: colors.tooltip.background,
					stepped: true,
					fill: true,
					tension: 0,
				},
				{
					label: 'target',
					data: sim.days.map(() => sim.targetLevel),
					borderColor: colors.axis,
					borderWidth: 1.5,
					borderDash: [5, 5],
					pointRadius: 0,
					pointHitRadius: 0,
					tension: 0,
				},
			],
		}
	}, [sim, labels, palette, colors.axis, colors.tooltip.background])

	const base = getBaseLineOptions()
	const options: ChartOptions<'line'> = {
		...base,
		plugins: {
			...base.plugins,
			tooltip: {
				...base.plugins?.tooltip,
				callbacks: {
					title: (items: TooltipItem<'line'>[]) => {
						const i = items[0]?.dataIndex ?? 0
						return labels[i] ? shortDate(labels[i]) : ''
					},
					label: (ctx: TooltipItem<'line'>) => {
						const v = ctx.parsed.y ?? 0
						return ` ${Math.round(v).toLocaleString('ru-RU')} ур.`
					},
				},
			},
		},
		scales: {
			...base.scales,
			x: {
				...base.scales?.x,
				ticks: {
					...base.scales?.x?.ticks,
					maxTicksLimit: 8,
					callback: (_, index) => shortDate(labels[index] ?? ''),
				},
			},
			y: {
				...base.scales?.y,
				beginAtZero: true,
				suggestedMax: sim.targetLevel,
				ticks: {
					...base.scales?.y?.ticks,
					maxTicksLimit: 5,
					callback: (v) =>
						typeof v === 'number' ? v.toLocaleString('ru-RU') : v,
				},
			},
		},
	}

	return (
		<div className="relative h-64 w-full md:h-72">
			<Line
				data={data}
				key={resolvedTheme ?? 'light'}
				options={options}
			/>
		</div>
	)
}
