import type { ChartOptions } from 'chart.js'
import {
	CategoryScale,
	Chart as ChartJS,
	Tooltip as ChartTooltip,
	Legend,
	LinearScale,
	PointElement,
} from 'chart.js'
import {
	CHART_FONTS,
	getBaseTooltipOptions,
	getChartColors,
} from '@/lib/chart-theme'

ChartJS.register(CategoryScale, LinearScale, PointElement, ChartTooltip, Legend)

export type BaseChartPoint = {
	x: string
	y: number
	[key: string]: unknown
}

type TooltipCallbacks = NonNullable<
	NonNullable<ChartOptions<'scatter'>['plugins']>['tooltip']
>['callbacks']

type DatasetConfig = {
	label: string
	data: BaseChartPoint[]
	pointColorFn: (point: BaseChartPoint) => string
}

export function useAuctionChartOptions(
	tooltipCallbacks?: TooltipCallbacks
): ChartOptions<'scatter'> {
	const colors = getChartColors()

	const tick = {
		color: colors.axis,
		font: {
			family: CHART_FONTS.body,
			weight: 600,
			size: 11,
		},
	}

	return {
		responsive: true,
		maintainAspectRatio: false,
		scales: {
			x: {
				reverse: true,
				type: 'category',
				ticks: tick,
				grid: { display: false },
				border: { display: false },
			},
			y: {
				type: 'linear',
				ticks: tick,
				grid: { color: colors.grid, drawTicks: false },
				border: { display: false, dash: [3, 4] },
			},
		},
		plugins: {
			legend: { display: false },
			tooltip: {
				...getBaseTooltipOptions(),
				callbacks: tooltipCallbacks,
			},
		},
		elements: {
			point: { hoverRadius: 7 },
		},
	}
}

export function createAuctionDataset(configs: DatasetConfig[]) {
	const colors = getChartColors()
	return {
		labels: configs[0]?.data.map((p) => p.x) ?? [],
		datasets: configs.map((cfg) => ({
			label: cfg.label,
			data: cfg.data,
			pointBackgroundColor: cfg.data.map((p) => cfg.pointColorFn(p)),
			pointBorderColor: colors.tooltip.background,
			pointBorderWidth: 2,
			pointRadius: 5,
			pointHoverRadius: 7,
			showLine: false,
		})),
	}
}

export function formatPrice(value: number): string {
	return Intl.NumberFormat('ru-RU').format(value)
}

export function buildTooltipLines(
	priceLabel: string,
	basePrice: number,
	extra: Record<string, number | string | undefined>
): string[] {
	const lines = [`${priceLabel}: ${formatPrice(basePrice)}`]

	for (const [key, value] of Object.entries(extra)) {
		if (value !== undefined && value !== '' && value !== 0) {
			lines.push(`${key}: ${value}`)
		}
	}

	return lines
}
