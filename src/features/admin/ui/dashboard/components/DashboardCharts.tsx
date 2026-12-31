'use client'

import type { ChartDataset } from 'chart.js'
import {
	BarElement,
	CategoryScale,
	Chart as ChartJS,
	Legend,
	LinearScale,
	LineElement,
	PointElement,
	Tooltip,
} from 'chart.js'
import { useTranslations } from 'next-intl'
import { useTheme } from 'next-themes'
import { Bar, Line } from 'react-chartjs-2'
import {
	createAreaGradient,
	getBaseBarOptions,
	getBaseLineOptions,
	getChartColors,
} from '@/lib/chart-theme'
import { ChartShell } from './Shared'

ChartJS.register(
	CategoryScale,
	LinearScale,
	BarElement,
	PointElement,
	LineElement,
	Tooltip,
	Legend
)

interface TrendPoint {
	date: string
	count: number
}

interface ContentTrendPoint {
	date: string
	builds: number
	articles: number
	arts: number
}

function shortDate(date: string): string {
	return date.slice(5)
}

function getPalette() {
	const { chart } = getChartColors().palette
	return {
		sky: chart[0],
		emerald: chart[1],
		violet: chart[2],
		amber: chart[3],
		rose: chart[4],
		cyan: chart[0],
		pink: chart[4],
		lime: chart[2],
		all: chart,
	}
}

function useLineOptions() {
	useTheme()
	const base = getBaseLineOptions()
	const colors = getChartColors()
	return {
		...base,
		plugins: {
			...base.plugins,
			legend: {
				display: true,
				position: 'top' as const,
				labels: {
					color: colors.axis,
					usePointStyle: true,
					pointStyle: 'circle' as const,
					boxWidth: 10,
					boxHeight: 10,
					padding: 12,
				},
			},
		},
	}
}

function useBarOptions() {
	useTheme()
	const base = getBaseBarOptions('')
	return {
		...base,
		plugins: {
			...base.plugins,
			legend: { display: false },
		},
	}
}

function lineDataset(
	label: string,
	data: number[],
	color: string,
	fill = true
): ChartDataset<'line', number[]> {
	return {
		label,
		data,
		borderColor: color,
		backgroundColor: fill
			? (context: {
					chart: {
						ctx: CanvasRenderingContext2D
						chartArea?: { top: number; bottom: number }
					}
				}) => createAreaGradient(context, color, 0.2, 0.01)
			: color,
		fill,
		tension: 0.35,
		borderWidth: 2.5,
		pointRadius: 0,
		pointHoverRadius: 5,
		pointHoverBorderWidth: 2,
		pointHoverBorderColor: getChartColors().tooltip.background,
	}
}

function barDataset(colors: string[]) {
	return {
		backgroundColor: colors,
		borderRadius: 6,
		borderSkipped: false,
		maxBarThickness: 28,
	}
}

export function RegistrationsChart({ trend }: { trend: TrendPoint[] }) {
	const options = useLineOptions()
	const t = useTranslations()
	const palette = getPalette()
	return (
		<ChartShell height="h-64">
			{trend.length === 0 ? (
				<EmptyChart />
			) : (
				<Line
					data={{
						labels: trend.map((p) => shortDate(p.date)),
						datasets: [
							lineDataset(
								t('admin.dashboard.labels.registrations'),
								trend.map((p) => p.count),
								palette.sky,
								true
							),
						],
					}}
					key={palette.sky}
					options={{
						...options,
						plugins: {
							...options.plugins,
							legend: { display: false },
						},
					}}
				/>
			)}
		</ChartShell>
	)
}

export function ContentCreatedChart({ trend }: { trend: ContentTrendPoint[] }) {
	const options = useLineOptions()
	const t = useTranslations()
	const palette = getPalette()
	return (
		<ChartShell height="h-64">
			{trend.length === 0 ? (
				<EmptyChart />
			) : (
				<Line
					data={{
						labels: trend.map((p) => shortDate(p.date)),
						datasets: [
							lineDataset(
								t('admin.dashboard.labels.builds'),
								trend.map((p) => p.builds),
								palette.emerald
							),
							lineDataset(
								t('admin.dashboard.labels.articles'),
								trend.map((p) => p.articles),
								palette.amber
							),
							lineDataset(
								t('admin.dashboard.labels.arts'),
								trend.map((p) => p.arts),
								palette.violet
							),
						],
					}}
					key={palette.emerald}
					options={options}
				/>
			)}
		</ChartShell>
	)
}

export function ViewsChart({
	views,
	labels,
}: {
	views: number[]
	labels: string[]
}) {
	const options = useBarOptions()
	const palette = getPalette()
	return (
		<ChartShell height="h-64">
			{views.every((v) => v === 0) ? (
				<EmptyChart />
			) : (
				<Bar
					data={{
						labels,
						datasets: [
							{
								...barDataset([
									palette.emerald,
									palette.amber,
									palette.violet,
									palette.cyan,
								]),
								data: views,
							},
						],
					}}
					key={palette.emerald}
					options={options}
				/>
			)}
		</ChartShell>
	)
}

export function ArticleStatusesChart({
	statuses,
	labels,
}: {
	statuses: number[]
	labels: string[]
}) {
	const options = useBarOptions()
	const palette = getPalette()
	return (
		<ChartShell height="h-64">
			{statuses.every((v) => v === 0) ? (
				<EmptyChart />
			) : (
				<Bar
					data={{
						labels,
						datasets: [
							{
								...barDataset([
									palette.amber,
									palette.emerald,
									palette.sky,
									palette.rose,
									palette.violet,
								]),
								data: statuses,
							},
						],
					}}
					key={palette.amber}
					options={options}
				/>
			)}
		</ChartShell>
	)
}

function EmptyChart() {
	return (
		<div className="text-muted-foreground flex h-full items-center justify-center text-sm">
			—
		</div>
	)
}
