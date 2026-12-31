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
	CHART_FONTS,
	createAreaGradient,
	getBaseLineOptions,
	getChartColors,
} from '@/lib/chart-theme'
import { formatDate } from '@/lib/date'
import type { ServerOnlineHistoryPoint } from '@/types/server-online.type'

ChartJS.register(
	CategoryScale,
	LinearScale,
	PointElement,
	LineElement,
	Tooltip,
	Legend,
	Filler
)

const REGION_LABELS: Record<string, string> = {
	RU: 'RU',
	OFT: 'OFT',
	EU: 'EU',
	NA: 'NA',
	NEA: 'NEA',
	SEA: 'SEA',
	GLOBAL: 'GLOBAL',
}

const REGION_TOKENS = {
	RU: 'chart1',
	OFT: 'chart4',
	EU: 'chart2',
	NA: 'chart3',
	NEA: 'warning',
	SEA: 'chart5',
	GLOBAL: 'primary',
} as const

export function OnlineChart({
	history,
}: {
	history: ServerOnlineHistoryPoint[]
}) {
	const { resolvedTheme } = useTheme()
	const labels = useMemo(
		() => Array.from(new Set(history.map((p) => p.createdAt))).sort(),
		[history]
	)
	const colors = getChartColors()
	const palette = colors.palette

	const chartData = useMemo((): ChartData<'line'> => {
		const series = new Map<
			string,
			{ label: string; color: string; data: (number | null)[] }
		>()
		for (const region of Object.keys(REGION_LABELS)) {
			const tokenKey =
				REGION_TOKENS[region as keyof typeof REGION_TOKENS] ?? 'chart1'
			series.set(region, {
				label: REGION_LABELS[region],
				color: palette[tokenKey],
				data: labels.map(() => null),
			})
		}

		for (const p of history) {
			const entry = series.get(p.region)
			if (!entry) continue
			const index = labels.indexOf(p.createdAt)
			if (index === -1) continue
			entry.data[index] = (entry.data[index] ?? 0) + p.online
		}

		return {
			labels,
			datasets: Array.from(series.values())
				.filter((s) => s.data.some((v) => v !== null))
				.map((s) => ({
					label: s.label,
					data: s.data,
					borderColor: s.color,
					backgroundColor: (context: {
						chart: {
							ctx: CanvasRenderingContext2D
							chartArea?: { top: number; bottom: number }
						}
					}) => createAreaGradient(context, s.color, 0.18, 0.01),
					borderWidth: 2,
					pointStyle: 'circle',
					pointRadius: 0,
					pointHitRadius: 8,
					pointHoverRadius: 5,
					tension: 0.35,
					fill: true,
				})),
		}
	}, [history, labels, palette])

	const base = getBaseLineOptions()
	const options: ChartOptions<'line'> = {
		...base,
		plugins: {
			...base.plugins,
			legend: {
				display: true,
				position: 'top',
				labels: {
					usePointStyle: true,
					pointStyle: 'circle',
					boxWidth: 10,
					boxHeight: 10,
					padding: 12,
					color: colors.axis,
					font: {
						size: 11,
						weight: 600,
						family: CHART_FONTS.body,
					},
				},
			},
			tooltip: {
				...base.plugins?.tooltip,
				callbacks: {
					title: (items: TooltipItem<'line'>[]) => {
						if (!items.length) return ''
						const label =
							(items[0].chart.data.labels as string[])[
								items[0].dataIndex
							] ?? ''
						return formatDate(label, 'datetime')
					},
					label: (ctx: TooltipItem<'line'>) => {
						const value = ctx.parsed.y ?? 0
						return ` ${ctx.dataset.label} : ${Math.round(value).toLocaleString()}`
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
					maxTicksLimit: 10,
					callback: (value) => {
						const label = labels[Number(value)] ?? ''
						return formatDate(label, 'time')
					},
				},
			},
			y: {
				...base.scales?.y,
				ticks: {
					...base.scales?.y?.ticks,
					callback: (value) => {
						if (typeof value !== 'number') return value
						return Math.round(value).toLocaleString()
					},
				},
			},
		},
	}

	return (
		<div className="relative h-72 w-full">
			<Line
				data={chartData}
				key={resolvedTheme ?? 'light'}
				options={options}
			/>
		</div>
	)
}
