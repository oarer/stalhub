import type { ChartData, ChartOptions, TooltipItem } from 'chart.js'
import {
	CategoryScale,
	Chart as ChartJS,
	Filler,
	Legend,
	LinearScale,
	LineElement,
	PointElement,
	Title,
	Tooltip,
} from 'chart.js'
import { useTranslations } from 'next-intl'
import { useTheme } from 'next-themes'
import React from 'react'
import { Line } from 'react-chartjs-2'
import { Card } from '@/components/ui'
import {
	CHART_FONTS,
	getBaseLineOptions,
	getChartColors,
	withChartAlpha,
} from '@/lib/chart-theme'

ChartJS.register(
	CategoryScale,
	LinearScale,
	PointElement,
	LineElement,
	Title,
	Tooltip,
	Legend,
	Filler
)

interface Block {
	startDamage: number
	endDamage: number
	damageDecreaseStart: number
	damageDecreaseEnd: number
	maxDistance: number
}

interface DamageChartProps {
	block: Block
}

// ! ОСТОРОЖНО СНИЗУ СТРАШНЫЙ (ГОВНО) КОД !

const round = (v: number, digits = 6): number =>
	Math.round(v * 10 ** digits) / 10 ** digits

const clamp = (v: number, a: number, b: number): number =>
	Math.max(a, Math.min(b, v))

const getDamageAt = (block: Block, x: number): number => {
	const startDamage = block.startDamage
	const endDamage = block.endDamage

	const maxDist = Math.max(0, block.maxDistance)
	const dds = clamp(block.damageDecreaseStart, 0, maxDist)
	const dde = clamp(block.damageDecreaseEnd, dds, maxDist)

	if (x <= dds) return startDamage
	if (x >= dde) return endDamage

	const t = (x - dds) / (dde - dds)
	return startDamage + t * (endDamage - startDamage)
}

const generateXsByRule = (block: Block): number[] => {
	const maxDist = Math.max(0, block.maxDistance)
	const xsSet = new Set<number>()

	xsSet.add(0)

	const dds = clamp(block.damageDecreaseStart, 0, maxDist)
	const dde = clamp(block.damageDecreaseEnd, dds, maxDist)

	const step1 = 10
	for (let x = 0; x <= dde; x += step1) {
		xsSet.add(round(x, 6))
	}

	if (dde < maxDist) {
		xsSet.add(round(maxDist, 6))
	}

	xsSet.add(round(dds, 6))
	xsSet.add(round(dde, 6))

	const xs = Array.from(xsSet).sort((a, b) => a - b)
	return xs
}

const generatePointsVariableSteps = (
	block: Block
): { x: number; y: number }[] => {
	const xs = generateXsByRule(block)
	const points = xs.map((x) => {
		const y = getDamageAt(block, x)
		return { x: round(x, 6), y }
	})
	return points
}

export const DamageChart: React.FC<DamageChartProps> = ({ block }) => {
	const { resolvedTheme } = useTheme()
	const t = useTranslations()

	const points = React.useMemo(
		() => generatePointsVariableSteps(block),
		[block]
	)

	const colors = getChartColors()
	const accent = colors.palette.chart1

	const data: ChartData<'line', { x: number; y: number }[], number> = {
		datasets: [
			{
				label: 'dmg',
				data: points,
				parsing: false,
				fill: true,
				tension: 0,
				borderWidth: 2.5,
				pointRadius: 0,
				pointHitRadius: 8,
				pointHoverRadius: 5,
				pointHoverBorderWidth: 2,
				pointHoverBorderColor: colors.tooltip.background,
				borderColor: accent,
				backgroundColor: (context: {
					chart: {
						ctx: CanvasRenderingContext2D
						chartArea?: { top: number; bottom: number }
					}
				}) => {
					const { ctx, chartArea } = context.chart
					if (!chartArea) return withChartAlpha(accent, 0.16)
					const gradient = ctx.createLinearGradient(
						0,
						chartArea.top,
						0,
						chartArea.bottom
					)
					gradient.addColorStop(0, withChartAlpha(accent, 0.3))
					gradient.addColorStop(1, withChartAlpha(accent, 0.02))
					return gradient
				},
			},
		],
	}

	const base = getBaseLineOptions()
	const options = {
		...base,
		plugins: {
			...base.plugins,
			tooltip: {
				...base.plugins?.tooltip,
				callbacks: {
					title: (tooltipItems: TooltipItem<'line'>[]) => {
						if (tooltipItems.length === 0) return ''

						const item = tooltipItems[0]
						const parsed = item.parsed as { x: number; y: number }
						return `${t('ttk.page.charts.distance')} ${Math.round(parsed.x)} ${t('unit.meter')}`
					},

					label: (context: TooltipItem<'line'>): string => {
						const parsed = context.parsed as {
							x: number
							y: number
						}
						const dmg = Math.round(parsed.y * 100) / 100
						return `${t('ttk.page.charts.damage')}: ${dmg}`
					},
				},
			},
		},
		scales: {
			...base.scales,
			x: {
				...base.scales?.x,
				type: 'linear',
				title: {
					display: true,
					text: t('ttk.page.charts.dist_meter'),
					color: colors.axis,
					font: {
						family: CHART_FONTS.body,
						size: 11,
						weight: 600,
					},
				},
				min: 0,
				max: Math.max(0, block.maxDistance),
				grace: 0,
				ticks: {
					...base.scales?.x?.ticks,
					callback: (value) => {
						const v = Number(value)
						return Number.isInteger(v) ? v.toString() : v.toFixed(1)
					},
				},
			},
			y: {
				...base.scales?.y,
				beginAtZero: true,
				title: {
					display: true,
					text: t('ttk.page.charts.damage'),
					color: colors.axis,
					font: {
						family: CHART_FONTS.body,
						size: 11,
						weight: 600,
					},
				},
			},
		},
	} as ChartOptions<'line'>

	return (
		<Card.Root className="h-80 w-full py-8">
			<Card.Header>
				<h2 className="text-center">
					{t('ttk.page.charts.dist_damage')}
				</h2>
			</Card.Header>

			<Line
				data={data}
				key={resolvedTheme ?? 'light'}
				options={options}
			/>
		</Card.Root>
	)
}
