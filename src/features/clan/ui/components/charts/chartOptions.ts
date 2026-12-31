import type { ChartOptions, TooltipItem } from 'chart.js'
import {
	BarElement,
	CategoryScale,
	Chart as ChartJS,
	Legend,
	LinearScale,
	Title,
	Tooltip,
} from 'chart.js'
import { getBaseBarOptions } from '@/lib/chart-theme'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

export function baseBarOptions(title: string): ChartOptions<'bar'> {
	const base = getBaseBarOptions(title)

	return {
		...base,
		plugins: {
			...base.plugins,
			tooltip: {
				...base.plugins?.tooltip,
				callbacks: {
					label: (item: TooltipItem<'bar'>) =>
						`${item.dataset.label}: ${Number(item.raw ?? 0).toFixed(2)}`,
				},
			},
		},
	}
}

export function resultBarOptions(): ChartOptions<'bar'> {
	const base = baseBarOptions('')

	return {
		...base,
		scales: {
			...base.scales,
			y: {
				...base.scales?.y,
				beginAtZero: true,
				max: 1,
				ticks: { ...base.scales?.y?.ticks, precision: 0 },
			},
		},
	} as ChartOptions<'bar'>
}

export function squadBarOptions(): ChartOptions<'bar'> {
	const base = baseBarOptions('')

	return {
		...base,
		plugins: {
			...base.plugins,
			title: { display: false, text: '' },
		},
	}
}
