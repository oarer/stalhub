import type { ChartOptions } from 'chart.js'
import { montserrat, unbounded } from '@/app/fonts'

function token(name: string, fallback: string): string {
	if (typeof document === 'undefined') return fallback

	return (
		getComputedStyle(document.documentElement)
			.getPropertyValue(name)
			.trim() || fallback
	)
}

export const CHART_FONTS = {
	heading: unbounded.style.fontFamily,
	body: montserrat.style.fontFamily,
} as const

export function withChartAlpha(color: string, alpha: number): string {
	return `color-mix(in oklab, ${color} ${Math.round(alpha * 100)}%, transparent)`
}

export function createAreaGradient(
	context: {
		chart: {
			ctx: CanvasRenderingContext2D
			chartArea?: { top: number; bottom: number }
		}
	},
	color: string,
	topAlpha = 0.32,
	bottomAlpha = 0.02
): CanvasGradient | string {
	const { ctx, chartArea } = context.chart
	if (!chartArea) return withChartAlpha(color, topAlpha)
	const gradient = ctx.createLinearGradient(
		0,
		chartArea.top,
		0,
		chartArea.bottom
	)
	gradient.addColorStop(0, withChartAlpha(color, topAlpha))
	gradient.addColorStop(1, withChartAlpha(color, bottomAlpha))
	return gradient
}

export function getChartPalette() {
	const chart = [
		token('--chart-1', '#3f86b0'),
		token('--chart-2', '#3a9aa0'),
		token('--chart-3', '#4f9a6a'),
		token('--chart-4', '#b08a3c'),
		token('--chart-5', '#b85a4c'),
	] as const

	return {
		primary: token('--primary', chart[0]),
		success: token('--success', chart[2]),
		warning: token('--warning', chart[3]),
		info: token('--info', chart[0]),
		destructive: token('--destructive', chart[4]),
		chart1: chart[0],
		chart2: chart[1],
		chart3: chart[2],
		chart4: chart[3],
		chart5: chart[4],
		chart,
	}
}

export function getChartColors() {
	return {
		tooltip: {
			background: token(
				'--chart-tooltip-bg',
				token('--card', '#ffffff')
			),
			titleColor: token(
				'--chart-tooltip-title',
				token('--card-foreground', '#1c1d1f')
			),
			bodyColor: token(
				'--chart-tooltip-body',
				token('--muted-foreground', '#5c626b')
			),
			borderColor: token(
				'--chart-tooltip-border',
				token('--border', '#c9ced6')
			),
		},
		axis: token('--chart-axis', '#5c626b'),
		grid: token('--chart-grid', '#e2e5e9'),
		palette: getChartPalette(),
	}
}

function getTickStyle(colors: ReturnType<typeof getChartColors>) {
	return {
		color: colors.axis,
		font: {
			family: CHART_FONTS.body,
			size: 11,
			weight: 600,
		},
	}
}

function getTooltipBase(colors: ReturnType<typeof getChartColors>) {
	return {
		backgroundColor: colors.tooltip.background,
		titleColor: colors.tooltip.titleColor,
		bodyColor: colors.tooltip.bodyColor,
		borderColor: colors.tooltip.borderColor,
		borderWidth: 1,
		cornerRadius: 12,
		padding: 12,
		boxWidth: 10,
		boxHeight: 10,
		usePointStyle: true,
		titleFont: {
			family: CHART_FONTS.heading,
			size: 11,
			weight: 600,
		},
		bodyFont: {
			family: CHART_FONTS.body,
			size: 12,
			weight: 600,
		},
	}
}

export function getBaseTooltipOptions() {
	const colors = getChartColors()
	return {
		...getTooltipBase(colors),
		mode: 'nearest' as const,
		intersect: false,
		displayColors: false,
	}
}

/** Общая база для линейных графиков: тултип из токенов, горизонтальная сетка, без легенды */
export function getBaseLineOptions(): ChartOptions<'line'> {
	const colors = getChartColors()
	const ticks = getTickStyle(colors)

	return {
		maintainAspectRatio: false,
		responsive: true,
		interaction: { intersect: false, mode: 'index' },
		plugins: {
			legend: { display: false },
			tooltip: {
				...getTooltipBase(colors),
				mode: 'nearest',
				intersect: false,
				displayColors: false,
			},
		},
		scales: {
			x: {
				grid: { display: false },
				border: { display: false },
				ticks: {
					...ticks,
					maxTicksLimit: 6,
					maxRotation: 0,
				},
			},
			y: {
				beginAtZero: true,
				grid: {
					color: colors.grid,
					drawTicks: false,
				},
				border: { display: false, dash: [3, 4] },
				ticks: {
					...ticks,
					padding: 8,
					maxTicksLimit: 6,
				},
			},
		},
	}
}

export function getBaseBarOptions(title: string): ChartOptions<'bar'> {
	const colors = getChartColors()
	const ticks = getTickStyle(colors)

	return {
		maintainAspectRatio: false,
		responsive: true,
		plugins: {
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
						family: CHART_FONTS.body,
						size: 11,
						weight: 600,
					},
				},
			},
			title: { display: false, text: title },
			tooltip: {
				...getTooltipBase(colors),
				mode: 'nearest',
				intersect: false,
			},
		},
		scales: {
			x: {
				grid: { display: false },
				border: { display: false },
				ticks: {
					...ticks,
					maxRotation: 45,
				},
			},
			y: {
				beginAtZero: true,
				grid: {
					color: colors.grid,
					drawTicks: false,
				},
				border: { display: false, dash: [3, 4] },
				ticks: {
					...ticks,
					padding: 8,
				},
			},
		},
	}
}
