'use client'

import {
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
import { useTranslations } from 'next-intl'
import { useTheme } from 'next-themes'
import { useMemo } from 'react'
import { Line } from 'react-chartjs-2'
import {
	CHART_FONTS,
	createAreaGradient,
	getBaseLineOptions,
	getChartColors,
} from '@/lib/chart-theme'

ChartJS.register(
	LinearScale,
	PointElement,
	LineElement,
	Tooltip,
	Legend,
	Filler
)

export interface TTKSeries {
	label: string
	color: string
	labelColor: string
	points: { x: number; y: number; shots: number }[]
}

function interpolateY(
	points: { x: number; y: number; shots: number }[],
	targetX: number
): number | null {
	if (points.length === 0) return null

	const first = points[0]
	const last = points[points.length - 1]

	if (targetX < first.x || targetX > last.x) {
		return null
	}

	if (first.x === targetX) return first.y
	if (last.x === targetX) return last.y

	for (let i = 0; i < points.length - 1; i++) {
		if (points[i].x <= targetX && points[i + 1].x >= targetX) {
			const lower = points[i]
			const upper = points[i + 1]
			const ratio = (targetX - lower.x) / (upper.x - lower.x)
			return lower.y + ratio * (upper.y - lower.y)
		}
	}

	return null
}

function interpolateShots(
	points: { x: number; y: number; shots: number }[],
	targetX: number
): number | null {
	if (points.length === 0) return null

	const first = points[0]
	const last = points[points.length - 1]

	if (targetX < first.x || targetX > last.x) {
		return null
	}

	if (first.x === targetX) return first.shots
	if (last.x === targetX) return last.shots

	for (let i = 0; i < points.length - 1; i++) {
		if (points[i].x <= targetX && points[i + 1].x >= targetX) {
			const lower = points[i]
			const upper = points[i + 1]
			const ratio = (targetX - lower.x) / (upper.x - lower.x)
			const delta = upper.shots - lower.shots
			return Math.round(lower.shots + ratio * delta)
		}
	}

	return null
}

export function TTKChart({
	series,
	maxDist,
}: {
	series: TTKSeries[]
	maxDist: number
}) {
	const { resolvedTheme } = useTheme()
	const t = useTranslations()
	const colors = getChartColors()

	const chartData = useMemo((): ChartData<'line'> => {
		if (!series.length) return { datasets: [] }

		const allXValues = new Set<number>()
		for (const s of series) {
			for (const p of s.points) {
				allXValues.add(p.x)
			}
		}
		const sortedX = Array.from(allXValues).sort((a, b) => a - b)

		const bounds = series.map((s) => {
			const pts = s.points
			return {
				minX: pts.length > 0 ? pts[0].x : 0,
				maxX: pts.length > 0 ? pts[pts.length - 1].x : 0,
			}
		})

		const datasets = series.map((s, i) => {
			const b = bounds[i]
			const data = sortedX
				.filter((x) => x >= b.minX && x <= b.maxX)
				.map((x) => {
					const y = interpolateY(s.points, x)!
					const shots = interpolateShots(s.points, x)!
					return { x, y, shots }
				})

			return {
				label: s.label,
				labelColor: s.labelColor,
				data,
				borderColor: s.color,
				backgroundColor: (context: {
					chart: {
						ctx: CanvasRenderingContext2D
						chartArea?: { top: number; bottom: number }
					}
				}) => createAreaGradient(context, s.color, 0.16, 0.01),
				borderWidth: 2.5,
				pointStyle: 'circle',
				pointRadius: 0,
				pointHitRadius: 8,
				pointHoverRadius: 5,
				pointHoverBorderWidth: 2,
				pointHoverBorderColor: colors.tooltip.background,
				parsing: false,
				tension: 0.15,
				fill: true,
			}
		})

		return { datasets } as ChartData<'line'>
	}, [series, colors.tooltip.background])

	const base = getBaseLineOptions()
	const options = {
		...base,
		plugins: {
			...base.plugins,
			legend: {
				display: true,
				position: 'bottom',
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
						const x = items[0].parsed.x ?? 0
						return `${Math.round(x)} ${t('unit.meter')}`
					},
					label: (ctx: TooltipItem<'line'>) => {
						const value = ctx.parsed.y ?? 0
						const shots =
							(ctx.raw as { shots?: number }).shots ?? 0
						return [
							` ${ctx.dataset.label} : ${shots} • ${value.toFixed(2)}${t('unit.second')}`,
						]
					},
				},
			},
		},
		scales: {
			x: {
				...base.scales?.x,
				type: 'linear',
				min: 0,
				max: maxDist,
				ticks: {
					...base.scales?.x?.ticks,
					stepSize: 10,
				},
			},
			y: {
				...base.scales?.y,
				ticks: {
					...base.scales?.y?.ticks,
					callback: (value) => {
						if (typeof value !== 'number') return value
						return (value as number).toFixed(2)
					},
				},
			},
		},
	} as ChartOptions<'line'>

	return (
		<div className="h-full w-full">
			<Line
				data={chartData}
				key={resolvedTheme ?? 'light'}
				options={options}
			/>
		</div>
	)
}
