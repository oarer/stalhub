'use client'

import { useQuery } from '@tanstack/react-query'
import {
	CategoryScale,
	Chart as ChartJS,
	Filler,
	Legend,
	LinearScale,
	LineElement,
	PointElement,
	Tooltip,
} from 'chart.js'
import { useLocale, useTranslations } from 'next-intl'
import { useMemo } from 'react'
import { Line } from 'react-chartjs-2'
import { Card } from '@/components/ui/Card'
import { getChartColors } from '@/lib/chart-theme'
import { adminAwardsQueries } from '@/queries/admin/awards.queries'
import type { AdminAwardCampaign, AdminAwardMetrics } from '@/types/admin.type'
import {
	ChartShell,
	MetricCard,
} from '@/views/admin/dashboard/components/Shared'

const numberFmt = new Intl.NumberFormat()

ChartJS.register(
	CategoryScale,
	LinearScale,
	PointElement,
	LineElement,
	Tooltip,
	Legend,
	Filler
)

export default function MetricsTab({
	campaign,
}: {
	campaign: AdminAwardCampaign | null
}) {
	const t = useTranslations()
	const locale = useLocale()
	const query = useQuery({
		...adminAwardsQueries.stats(campaign?.id ?? ''),
		enabled: !!campaign,
	})

	if (!campaign) return <p>{t('admin.awards.selectCampaign')}</p>

	const data = query.data
	const title = (value: Record<string, string | undefined>) =>
		value[locale] ?? value.ru ?? ''

	return (
		<div className="flex flex-col gap-4">
			<section className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
				<MetricCard
					accent="violet"
					icon="lucide:vote"
					label={t('admin.awards.metrics.totalVotes')}
					value={numberFmt.format(data?.total ?? 0)}
				/>
				<MetricCard
					accent="sky"
					icon="lucide:users"
					label={t('admin.awards.metrics.uniqueVoters')}
					value={numberFmt.format(data?.unique_voters ?? 0)}
				/>
				<MetricCard
					accent="emerald"
					icon="lucide:user-check"
					label={t('admin.awards.metrics.exboUsers')}
					value={numberFmt.format(data?.exbo_users ?? 0)}
				/>
				<MetricCard
					accent="amber"
					icon="lucide:percent"
					label={t('admin.awards.metrics.turnout')}
					value={`${data?.turnout ?? 0}%`}
				/>
				<MetricCard
					accent="rose"
					icon="lucide:ban"
					label={t('admin.awards.metrics.excludedVotes')}
					value={numberFmt.format(data?.excluded ?? 0)}
				/>
			</section>

			<section className="grid grid-cols-1 gap-3">
				<ChartShell
					action={
						<span className="text-muted-foreground text-xs">
							{data?.timeline.granularity === 'hour'
								? t('admin.awards.metrics.byHour')
								: t('admin.awards.metrics.byDay')}
						</span>
					}
					height="h-56"
					title={t('admin.awards.metrics.timeline')}
				>
					<Timeline data={data} />
				</ChartShell>
			</section>

			{query.isPending ? (
				<p className="text-muted-foreground text-sm">
					{t('admin.awards.metrics.loading')}
				</p>
			) : (data?.categories.length ?? 0) === 0 ? (
				<p className="text-muted-foreground text-sm">
					{t('admin.awards.metrics.noData')}
				</p>
			) : (
				<div className="grid gap-3 lg:grid-cols-2">
					{data?.categories.map((category) => (
						<Card.Root
							className="flex flex-col gap-3 p-4"
							key={category.id}
						>
							<div className="flex items-start justify-between gap-2">
								<div className="flex flex-col">
									<p className="text-sm font-semibold">
										{title(
											category.title_i18n as Record<
												string,
												string | undefined
											>
										)}
									</p>
									<span className="text-muted-foreground text-xs">
										{category.nominees_count}{' '}
										{t('admin.awards.nominees')}
									</span>
								</div>
								<div className="text-right">
									<p className="text-sm font-semibold">
										{category.votes_count}
									</p>
									<span className="text-muted-foreground text-xs">
										{t('admin.awards.metrics.votes')}
									</span>
								</div>
							</div>
							<div className="grid max-h-80 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
								{category.nominees.map((nominee) => (
									<div
										className="border-border/60 flex min-w-0 items-center gap-2 rounded-lg border p-2"
										key={nominee.id}
									>
										<DonutChart percent={nominee.share} />
										<div className="flex min-w-0 flex-col">
											<span className="truncate text-xs font-medium">
												{nominee.name}
											</span>
											<span className="text-muted-foreground text-[11px] tabular-nums">
												{nominee.votes_count}{' '}
												{t(
													'admin.awards.metrics.votes'
												)}
												{nominee.excluded_count > 0 && (
													<>
														{' · '}
														{nominee.excluded_count}{' '}
														{t(
															'admin.awards.metrics.excluded'
														)}
													</>
												)}
											</span>
										</div>
									</div>
								))}
							</div>
						</Card.Root>
					))}
				</div>
			)}
		</div>
	)
}

function DonutChart({
	percent,
	size = 44,
	stroke = 5,
}: {
	percent: number
	size?: number
	stroke?: number
}) {
	const normalized = Math.min(Math.max(percent, 0), 100)
	const radius = (size - stroke) / 2
	const circumference = 2 * Math.PI * radius
	const dash = (normalized / 100) * circumference
	return (
		<svg
			aria-label={`${normalized}%`}
			className="shrink-0"
			height={size}
			role="img"
			viewBox={`0 0 ${size} ${size}`}
			width={size}
		>
			<g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
				<circle
					className="text-muted"
					cx={size / 2}
					cy={size / 2}
					fill="none"
					r={radius}
					stroke="currentColor"
					strokeWidth={stroke}
				/>
				<circle
					className="text-primary transition-[stroke-dasharray] duration-500"
					cx={size / 2}
					cy={size / 2}
					fill="none"
					r={radius}
					stroke="currentColor"
					strokeDasharray={`${dash} ${circumference}`}
					strokeLinecap="round"
					strokeWidth={stroke}
				/>
			</g>
			<text
				className="text-foreground fill-current text-[10px] font-semibold tabular-nums"
				dominantBaseline="central"
				textAnchor="middle"
				x={size / 2}
				y={size / 2}
			>
				{Math.round(normalized)}%
			</text>
		</svg>
	)
}

function Timeline({ data }: { data: AdminAwardMetrics | undefined }) {
	const t = useTranslations()
	const locale = useLocale()
	const buckets = data?.timeline.buckets ?? []
	const granularity = data?.timeline.granularity ?? 'day'

	const chartData = useMemo(() => {
		const labels = buckets.map((bucket) => {
			const date = new Date(bucket.at)
			return granularity === 'hour'
				? date.toLocaleTimeString(locale, {
						hour: '2-digit',
						minute: '2-digit',
					})
				: date.toLocaleDateString(locale, {
						day: '2-digit',
						month: '2-digit',
					})
		})
		return {
			labels,
			datasets: [
				{
					label: t('admin.awards.metrics.votes'),
					data: buckets.map((bucket) => bucket.votes),
					borderColor: '#8b5cf6',
					backgroundColor: 'rgba(139, 92, 246, 0.18)',
					borderWidth: 2.5,
					pointRadius: 2,
					pointHoverRadius: 5,
					pointHitRadius: 8,
					tension: 0.35,
					fill: true,
				},
			],
		}
	}, [buckets, granularity, locale, t])

	const colors = getChartColors()
	const options = useMemo(
		() => ({
			responsive: true,
			maintainAspectRatio: false,
			interaction: { intersect: false, mode: 'index' as const },
			plugins: {
				legend: { display: false },
				tooltip: {
					backgroundColor: colors.tooltip.background,
					titleColor: colors.tooltip.titleColor,
					bodyColor: colors.tooltip.bodyColor,
					borderColor: colors.tooltip.borderColor,
					borderWidth: 1,
					padding: 10,
					callbacks: {
						title: (items: { dataIndex: number }[]) =>
							items.length
								? new Date(
										buckets[items[0].dataIndex]?.at ?? ''
									).toLocaleString(locale)
								: '',
					},
				},
			},
			scales: {
				x: {
					grid: { display: false },
					ticks: {
						color: colors.axis,
						maxTicksLimit: 8,
						maxRotation: 0,
						font: { size: 11, weight: 'bold' as const },
					},
				},
				y: {
					beginAtZero: true,
					ticks: {
						color: colors.axis,
						maxTicksLimit: 6,
						precision: 0,
						font: { size: 11, weight: 'bold' as const },
					},
					grid: { color: colors.grid },
				},
			},
		}),
		[buckets, colors, locale]
	)

	if (buckets.length === 0)
		return (
			<p className="text-muted-foreground py-6 text-center text-sm">
				{t('admin.awards.metrics.noData')}
			</p>
		)

	return (
		<div className="h-56 w-full">
			<Line data={chartData} options={options} />
		</div>
	)
}
