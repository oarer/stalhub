'use client'

import {
	BarElement,
	CategoryScale,
	Chart as ChartJS,
	Filler,
	LinearScale,
	LineElement,
	PointElement,
	Tooltip,
} from 'chart.js'
import { useTheme } from 'next-themes'
import { type ReactNode, useMemo } from 'react'
import { Bar, Line } from 'react-chartjs-2'
import { montserrat, unbounded } from '@/app/fonts'
import { Card } from '@/components/ui'
import { cn } from '@/shared/lib/cn'

ChartJS.register(
	CategoryScale,
	LinearScale,
	PointElement,
	LineElement,
	BarElement,
	Filler,
	Tooltip
)

const FALLBACK = {
	card: '#ffffff',
	cardForeground: '#1c1d1f',
	primary: '#2b7fa8',
	success: '#2f7d5a',
	muted: '#f1f2f4',
	mutedForeground: '#6b7079',
	chart1: '#3f86b0',
	chart2: '#3a9aa0',
	chart3: '#4f9a6a',
	chart4: '#b08a3c',
	chart5: '#b85a4c',
	chartAxis: '#5c626b',
	chartGrid: '#e2e5e9',
	tooltipBg: '#ffffff',
	tooltipTitle: '#1c1d1f',
	tooltipBody: '#5c626b',
	tooltipBorder: '#c9ced6',
}

type Tokens = typeof FALLBACK

function readTokens(theme: string | undefined): Tokens {
	if (typeof document === 'undefined' || !theme) return FALLBACK
	const style = getComputedStyle(document.documentElement)
	const value = (name: string, fallback: string) =>
		style.getPropertyValue(name).trim() || fallback
	return {
		card: value('--card', FALLBACK.card),
		cardForeground: value('--card-foreground', FALLBACK.cardForeground),
		primary: value('--primary', FALLBACK.primary),
		success: value('--success', FALLBACK.success),
		muted: value('--muted', FALLBACK.muted),
		mutedForeground: value('--muted-foreground', FALLBACK.mutedForeground),
		chart1: value('--chart-1', FALLBACK.chart1),
		chart2: value('--chart-2', FALLBACK.chart2),
		chart3: value('--chart-3', FALLBACK.chart3),
		chart4: value('--chart-4', FALLBACK.chart4),
		chart5: value('--chart-5', FALLBACK.chart5),
		chartAxis: value('--chart-axis', FALLBACK.chartAxis),
		chartGrid: value('--chart-grid', FALLBACK.chartGrid),
		tooltipBg: value('--chart-tooltip-bg', FALLBACK.tooltipBg),
		tooltipTitle: value('--chart-tooltip-title', FALLBACK.tooltipTitle),
		tooltipBody: value('--chart-tooltip-body', FALLBACK.tooltipBody),
		tooltipBorder: value('--chart-tooltip-border', FALLBACK.tooltipBorder),
	}
}

function useTokens() {
	const { resolvedTheme } = useTheme()
	return useMemo(() => readTokens(resolvedTheme), [resolvedTheme])
}

function withAlpha(color: string, alpha: number) {
	return `color-mix(in oklab, ${color} ${Math.round(alpha * 100)}%, transparent)`
}

function baseTooltip(tokens: Tokens) {
	return {
		backgroundColor: tokens.tooltipBg,
		titleColor: tokens.tooltipTitle,
		bodyColor: tokens.tooltipBody,
		borderColor: tokens.tooltipBorder,
		borderWidth: 1,
		cornerRadius: 12,
		padding: 12,
		boxWidth: 10,
		boxHeight: 10,
		usePointStyle: true,
		titleFont: {
			family: unbounded.style.fontFamily,
			size: 11,
			weight: 600,
		},
		bodyFont: {
			family: montserrat.style.fontFamily,
			size: 12,
			weight: 600,
		},
		displayColors: true,
	}
}

function baseScales(tokens: Tokens, stacked = false) {
	const tick = {
		color: tokens.chartAxis,
		font: {
			family: montserrat.style.fontFamily,
			size: 10,
			weight: 600,
		},
	}
	return {
		x: {
			stacked,
			grid: { display: false },
			border: { display: false },
			ticks: { ...tick, maxRotation: 0, maxTicksLimit: 8 },
		},
		y: {
			stacked,
			beginAtZero: true,
			grid: {
				color: tokens.chartGrid,
				drawTicks: false,
			},
			border: { display: false, dash: [3, 4] },
			ticks: { ...tick, padding: 8, maxTicksLimit: 5 },
		},
	}
}

function ChartLegend({
	items,
}: {
	items: { label: string; color: string }[]
}) {
	return (
		<div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
			{items.map((item) => (
				<span
					className="text-muted-foreground flex items-center gap-1.5 text-[11px] font-medium"
					key={item.label}
				>
					<span
						className="size-3 rounded-full"
						style={{ background: item.color }}
						suppressHydrationWarning
					/>
					{item.label}
				</span>
			))}
		</div>
	)
}

function ChartShell({
	title,
	description,
	badge,
	legend,
	children,
	className,
}: {
	title: string
	description: string
	badge?: ReactNode
	legend?: ReactNode
	children: ReactNode
	className?: string
}) {
	return (
		<Card.Root className={cn('flex flex-col gap-5', className)}>
			<div className="flex flex-wrap items-start justify-between gap-3">
				<div className="flex flex-col gap-1">
					<h2
						className={cn(
							`${unbounded.className} text-card-foreground text-[13px] leading-snug`
						)}
					>
						{title}
					</h2>
					<p className="text-muted-foreground font-mono text-[11px]">
						{description}
					</p>
				</div>
				{badge}
			</div>
			{legend}
			<div className="h-60">{children}</div>
		</Card.Root>
	)
}

function DeltaBadge({
	value,
	positive = true,
}: {
	value: string
	positive?: boolean
}) {
	return (
		<span
			className={cn(
				'rounded-full px-2.5 py-1 text-[11px] font-semibold',
				positive
					? 'bg-success/12 text-success'
					: 'bg-destructive/12 text-destructive'
			)}
		>
			{value}
		</span>
	)
}

const MONTHS = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн']

const VISITS = [420, 510, 470, 640, 720, 810]
const PREV_VISITS = [380, 430, 460, 520, 580, 610]

function LineDemo() {
	const tokens = useTokens()

	const options = useMemo(
		() => ({
			maintainAspectRatio: false,
			responsive: true,
			interaction: { mode: 'index' as const, intersect: false },
			plugins: {
				legend: { display: false },
				tooltip: {
					...baseTooltip(tokens),
					mode: 'index' as const,
					intersect: false,
					callbacks: {
						label: (ctx: { dataset: { label?: string }; parsed: { y: number | null } }) =>
							` ${ctx.dataset.label}: ${ctx.parsed.y ?? 0}`,
					},
				},
			},
			scales: baseScales(tokens),
		}),
		[tokens]
	)

	const data = useMemo(
		() => ({
			labels: MONTHS,
			datasets: [
				{
					label: 'Сейчас',
					data: VISITS,
					borderColor: tokens.chart1,
					pointBackgroundColor: tokens.chart1,
					pointBorderColor: tokens.card,
					pointBorderWidth: 2,
					pointRadius: 0,
					pointHoverRadius: 6,
					borderWidth: 2.5,
					tension: 0.4,
					fill: true,
					backgroundColor: (context: {
						chart: { ctx: CanvasRenderingContext2D; chartArea?: { top: number; bottom: number } }
					}) => {
						const { ctx, chartArea } = context.chart
						if (!chartArea) return withAlpha(tokens.chart1, 0.2)
						const gradient = ctx.createLinearGradient(
							0,
							chartArea.top,
							0,
							chartArea.bottom
						)
						gradient.addColorStop(0, withAlpha(tokens.chart1, 0.32))
						gradient.addColorStop(1, withAlpha(tokens.chart1, 0.02))
						return gradient
					},
				},
				{
					label: 'Прошлый период',
					data: PREV_VISITS,
					borderColor: tokens.mutedForeground,
					borderWidth: 1.5,
					borderDash: [4, 4],
					pointRadius: 0,
					pointHoverRadius: 5,
					tension: 0.4,
					fill: false,
				},
			],
		}),
		[tokens]
	)

	return (
		<ChartShell
			title="Посещения по месяцам"
			description="Линейный график · градиентная заливка из токена"
			badge={<DeltaBadge value="+32.8%" />}
			legend={
				<ChartLegend
					items={[
						{ label: 'Сейчас', color: tokens.chart1 },
						{ label: 'Прошлый период', color: tokens.mutedForeground },
					]}
				/>
			}
			className="lg:col-span-2"
		>
			<Line data={data} options={options} />
		</ChartShell>
	)
}

function BarDemo() {
	const tokens = useTokens()

	const options = useMemo(
		() => ({
			maintainAspectRatio: false,
			responsive: true,
			interaction: { mode: 'index' as const, intersect: false },
			plugins: {
				legend: { display: false },
				tooltip: {
					...baseTooltip(tokens),
					mode: 'index' as const,
					intersect: false,
				},
			},
			scales: baseScales(tokens),
		}),
		[tokens]
	)

	const data = useMemo(
		() => ({
			labels: MONTHS,
			datasets: [
				{
					label: 'Победы',
					data: [18, 24, 21, 30, 27, 34],
					backgroundColor: tokens.chart1,
					hoverBackgroundColor: tokens.primary,
					borderRadius: 6,
					borderSkipped: false,
					maxBarThickness: 18,
				},
				{
					label: 'Поражения',
					data: [14, 16, 19, 17, 20, 15],
					backgroundColor: withAlpha(tokens.chart4, 0.55),
					hoverBackgroundColor: tokens.chart4,
					borderRadius: 6,
					borderSkipped: false,
					maxBarThickness: 18,
				},
			],
		}),
		[tokens]
	)

	return (
		<ChartShell
			title="Результаты сессий"
			description="Столбцы · скругление 6px, без обводки"
			legend={
				<ChartLegend
					items={[
						{ label: 'Победы', color: tokens.chart1 },
						{ label: 'Поражения', color: tokens.chart4 },
					]}
				/>
			}
		>
			<Bar data={data} options={options} />
		</ChartShell>
	)
}

function MultiLineDemo() {
	const tokens = useTokens()

	const options = useMemo(
		() => ({
			maintainAspectRatio: false,
			responsive: true,
			interaction: { mode: 'index' as const, intersect: false },
			plugins: {
				legend: { display: false },
				tooltip: {
					...baseTooltip(tokens),
					mode: 'index' as const,
					intersect: false,
				},
			},
			scales: baseScales(tokens),
		}),
		[tokens]
	)

	const series = useMemo(
		() => [
			{
				label: 'RU',
				color: tokens.chart1,
				data: [120, 145, 132, 168, 190, 205],
			},
			{
				label: 'EU',
				color: tokens.chart2,
				data: [80, 92, 110, 105, 122, 130],
			},
			{
				label: 'NA',
				color: tokens.chart4,
				data: [40, 38, 52, 60, 58, 72],
			},
		],
		[tokens.chart1, tokens.chart2, tokens.chart4]
	)

	const data = useMemo(
		() => ({
			labels: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'],
			datasets: series.map((s) => ({
				label: s.label,
				data: s.data,
				borderColor: s.color,
				backgroundColor: (context: {
					chart: {
						ctx: CanvasRenderingContext2D
						chartArea?: { top: number; bottom: number }
					}
				}) => {
					const { ctx, chartArea } = context.chart
					if (!chartArea) return withAlpha(s.color, 0.2)
					const gradient = ctx.createLinearGradient(
						0,
						chartArea.top,
						0,
						chartArea.bottom
					)
					gradient.addColorStop(0, withAlpha(s.color, 0.22))
					gradient.addColorStop(1, withAlpha(s.color, 0.01))
					return gradient
				},
				borderWidth: 2,
				tension: 0.35,
				pointRadius: 0,
				pointHoverRadius: 5,
				pointHoverBorderWidth: 2,
				pointHoverBorderColor: tokens.card,
				fill: true,
			})),
		}),
		[series, tokens.card]
	)

	return (
		<ChartShell
			title="Онлайн по регионам"
			description="Мультисерия · точки только при наведении"
			legend={
				<ChartLegend
					items={series.map((s) => ({ label: s.label, color: s.color }))}
				/>
			}
		>
			<Line data={data} options={options} />
		</ChartShell>
	)
}

function Sparkline() {
	const width = 280
	const height = 72
	const pad = 6
	const values = [12, 19, 15, 24, 21, 30, 26, 34, 38, 33, 44, 48]
	const min = Math.min(...values)
	const max = Math.max(...values)
	const span = max - min || 1
	const step = (width - pad * 2) / (values.length - 1)
	const points = values.map((v, i) => [
		pad + i * step,
		height - pad - ((v - min) / span) * (height - pad * 2),
	])
	const line = points
		.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`)
		.join(' ')
	const area = `${line} L${(width - pad).toFixed(1)},${height - pad} L${pad},${height - pad} Z`

	return (
		<div className="flex h-full flex-col justify-between gap-4">
			<div className="flex flex-col gap-1">
				<span className="text-muted-foreground font-mono text-[11px]">
					Активных игроков
				</span>
				<div className="flex items-end gap-2">
					<span
						className={cn(
							`${unbounded.className} text-foreground text-3xl leading-none`
						)}
					>
						48 214
					</span>
					<DeltaBadge value="+12.4%" />
				</div>
			</div>
			<svg
				aria-hidden="true"
				className="h-24 w-full"
				preserveAspectRatio="none"
				viewBox={`0 0 ${width} ${height}`}
			>
				<defs>
					<linearGradient id="spark-fill" x1="0" x2="0" y1="0" y2="1">
						<stop
							offset="0%"
							stopColor="var(--primary)"
							stopOpacity="0.3"
						/>
						<stop
							offset="100%"
							stopColor="var(--primary)"
							stopOpacity="0.02"
						/>
					</linearGradient>
				</defs>
				<path d={area} fill="url(#spark-fill)" />
				<path
					d={line}
					fill="none"
					stroke="var(--primary)"
					strokeLinecap="round"
					strokeLinejoin="round"
					strokeWidth="2.5"
				/>
				<circle
					cx={points[points.length - 1]?.[0]}
					cy={points[points.length - 1]?.[1]}
					fill="var(--primary)"
					r="4"
					stroke="var(--card)"
					strokeWidth="2"
				/>
			</svg>
		</div>
	)
}

function TokenRow({ tokens }: { tokens: Tokens }) {
	const items = [
		{ name: '--chart-1', color: tokens.chart1 },
		{ name: '--chart-2', color: tokens.chart2 },
		{ name: '--chart-3', color: tokens.chart3 },
		{ name: '--chart-4', color: tokens.chart4 },
		{ name: '--chart-5', color: tokens.chart5 },
	]
	return (
		<div className="flex flex-wrap gap-2">
			{items.map((item) => (
				<div
					className="border-border/70 bg-card flex items-center gap-2 rounded-full border py-1 pr-3 pl-1"
					key={item.name}
				>
					<span
						className="size-4 rounded-full"
						style={{ background: item.color }}
						suppressHydrationWarning
					/>
					<span className="text-muted-foreground font-mono text-[10px]">
						{item.name}
					</span>
				</div>
			))}
		</div>
	)
}

export default function ChartsDesignPage() {
	const tokens = useTokens()

	const rules = [
		{
			title: 'Цвета только из токенов',
			text: 'chart-1…5 вместо #0092D1, #a855f7 и других хардкодов. В светлой и тёмной теме оттенки уже подобраны.',
		},
		{
			title: 'Типографика',
			text: 'Заголовки и легенды — Unbounded, подписи осей и значения — Montserrat. Размер подписей 10–11px, без лишнего bold.',
		},
		{
			title: 'Сетка и оси',
			text: 'Только горизонтальные линии цветом --chart-grid, оси без обводки, значения без вертикальной сетки. Акцент на данных, а не на сетке.',
		},
		{
			title: 'Тултип',
			text: 'Фон --chart-tooltip-bg, рамка --chart-tooltip-border, радиус 12px, точка-маркер вместо цветного квадрата.',
		},
		{
			title: 'Линии и заливка',
			text: 'Толщина 2–2.5px, сглаживание 0.35–0.4, градиент из основного цвета к прозрачному. Точки скрыты до наведения.',
		},
		{
			title: 'Легенда',
			text: 'Вынесена в HTML над графиком: цветные точки, спокойный muted-текст. Не дублирует подписи осей и не съедает высоту.',
		},
	]

	return (
		<section className="mx-auto flex min-h-screen max-w-6xl flex-col gap-10 px-6 py-12">
			<header className="flex flex-col gap-4">
				<span className="text-muted-foreground font-mono text-[11px]">
					stalhub / test / charts
				</span>
				<h1 className={cn(`${unbounded.className} text-foreground text-3xl leading-tight`)}>
					Графики в стиле системы
				</h1>
				<p className="text-muted-foreground max-w-2xl text-sm leading-relaxed">
					Варианты оформления графиков на основе текущих токенов и
					типографики. Одна палитра, один тултип, одна сетка — чтобы
					графики в клане, онлайне, персоналке и калькуляторах
					выглядели частью одного продукта.
				</p>
				<TokenRow tokens={tokens} />
			</header>

			<div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
				<LineDemo />
				<BarDemo />
				<MultiLineDemo />
			</div>

			<div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
				<Card.Root className="flex flex-col gap-4">
					<div className="flex flex-col gap-1">
						<h2
							className={cn(
								`${unbounded.className} text-card-foreground text-[13px] leading-snug`
							)}
						>
							KPI + спарклайн
						</h2>
						<p className="text-muted-foreground font-mono text-[11px]">
							Компактный виджет для сводок
						</p>
					</div>
					<div className="h-60">
						<Sparkline />
					</div>
				</Card.Root>

				<Card.Root className="flex flex-col gap-4 lg:col-span-2">
					<div className="flex flex-col gap-1">
						<h2
							className={cn(
								`${unbounded.className} text-card-foreground text-[13px] leading-snug`
							)}
						>
							Что меняем
						</h2>
						<p className="text-muted-foreground font-mono text-[11px]">
							Общие правила для всех графиков
						</p>
					</div>
					<div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
						{rules.map((rule) => (
							<div
								className="border-border/60 flex flex-col gap-1 border-l pl-3"
								key={rule.title}
							>
								<span className="text-card-foreground text-[12px] font-semibold">
									{rule.title}
								</span>
								<span className="text-muted-foreground text-[12px] leading-relaxed">
									{rule.text}
								</span>
							</div>
						))}
					</div>
				</Card.Root>
			</div>
		</section>
	)
}
