'use client'

import { useQuery } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { useMemo, useState, type ReactNode } from 'react'
import { mtsExtended } from '@/app/fonts'
import { Card } from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import { Pagination } from '@/components/ui/Pagination'
import { Skeleton } from '@/components/ui/Skeleton'
import {
	alignClass,
	type ColumnDef,
	flexRender,
	getColumnAlign,
	Table,
	useTableSort,
} from '@/components/ui/Table'
import { Tabs } from '@/components/ui/Tabs'
import { serverOnlineQueries } from '@/entities/server-online'
import { cn } from '@/lib/cn'
import { formatDate } from '@/lib/date'
import type {
	NewYearCohortMetric,
	NewYearEntry,
	NewYearMetricsPeriod,
} from '@/types/server-online.type'

const NEWYEAR_PAGE_SIZE = 100
const NEWYEAR_REGIONS = ['RU', 'EU'] as const
const NEWYEAR_METRIC_PERIODS = [
	{ value: '1h', label: 'servers.newyearPeriod1h' },
	{ value: '10m', label: 'servers.newyearPeriod10m' },
	{ value: '5m', label: 'servers.newyearPeriod5m' },
	{ value: '1m', label: 'servers.newyearPeriod1m' },
] as const satisfies readonly {
	value: NewYearMetricsPeriod
	label: string
}[]

function GrowthValue({ value }: { value: number | null | undefined }) {
	if (value === null || value === undefined) {
		return <span className="text-muted-foreground font-mono">—</span>
	}

	return (
		<span
			className={cn(
				'font-mono font-semibold',
				value > 0 && 'text-emerald-500',
				value < 0 && 'text-red-500',
				value === 0 && 'text-muted-foreground'
			)}
		>
			{value.toLocaleString()}
		</span>
	)
}

function MetricCard({
	title,
	loading,
	failed,
	errorText,
	children,
}: {
	title: string
	loading: boolean
	failed: boolean
	errorText: string
	children: ReactNode
}) {
	return (
		<Card.Root>
			<Card.Header>
				<Card.Title className="text-muted-foreground text-sm font-semibold tracking-wide uppercase">
					{title}
				</Card.Title>
			</Card.Header>
			<Card.Content className="flex flex-1 flex-col justify-center">
				{loading ? (
					<Skeleton className="h-20 w-full" />
				) : failed ? (
					<span className="text-muted-foreground text-sm">
						{errorText}
					</span>
				) : (
					children
				)}
			</Card.Content>
		</Card.Root>
	)
}

function CohortMetricContent({
	metric,
	period,
}: {
	metric: NewYearCohortMetric | undefined
	period: NewYearMetricsPeriod
}) {
	const t = useTranslations()

	return (
		<div className="space-y-3">
			<div className="grid grid-cols-2 gap-3">
				<div>
					<div className="text-muted-foreground text-xs tracking-wide uppercase">
						{t('servers.newyearMinScore')}
					</div>
					<div className="font-mono text-xl font-semibold">
						{metric?.minScore != null
							? metric.minScore.toLocaleString()
							: '—'}
					</div>
					<div className="text-muted-foreground flex items-center gap-1 text-xs">
						<span>{t('servers.newyearGrowth')}:</span>
						<GrowthValue
							value={metric?.minGrowth[period] ?? null}
						/>
					</div>
				</div>
				<div>
					<div className="text-muted-foreground text-xs tracking-wide uppercase">
						{t('servers.newyearMaxScore')}
					</div>
					<div className="text-primary font-mono text-xl font-semibold">
						{metric?.topScore != null
							? metric.topScore.toLocaleString()
							: '—'}
					</div>
					<div className="text-muted-foreground flex items-center gap-1 text-xs">
						<span>{t('servers.newyearGrowth')}:</span>
						<GrowthValue
							value={metric?.topGrowth[period] ?? null}
						/>
					</div>
				</div>
			</div>
		</div>
	)
}

export default function NewYearLeaderboardView() {
	const t = useTranslations()
	const [region, setRegion] = useState('RU')
	const [page, setPage] = useState(1)
	const [search, setSearch] = useState('')
	const [metricsPeriod, setMetricsPeriod] =
		useState<NewYearMetricsPeriod>('1h')

	const { data, isPending, isError } = useQuery(
		serverOnlineQueries.newyear(
			region.toLowerCase(),
			NEWYEAR_PAGE_SIZE,
			(page - 1) * NEWYEAR_PAGE_SIZE,
			search.trim()
		)
	)
	const metricsQuery = useQuery(
		serverOnlineQueries.newyearMetrics(region.toLowerCase())
	)
	const metrics = metricsQuery.data
	const metricsLoading = metricsQuery.isPending
	const metricsFailed = metricsQuery.isError || Boolean(metrics?.error)

	const rows = data?.players ?? []

	const columns = useMemo<ColumnDef<NewYearEntry>[]>(
		() => [
			{
				accessorKey: 'position',
				header: '#',
				cell: ({ row }) => (
					<span className="font-mono font-semibold">
						{row.original.position}
					</span>
				),
				meta: { align: 'right' },
			},
			{
				accessorKey: 'nickname',
				header: t('servers.newyearPlayer'),
				cell: ({ row }) => (
					<span className="font-semibold">
						{row.original.nickname}
					</span>
				),
			},
			{
				accessorKey: 'score',
				header: t('servers.newyearScore'),
				cell: ({ row }) => (
					<span className="text-primary font-mono font-semibold">
						{row.original.score.toLocaleString()}
					</span>
				),
				meta: { align: 'right' },
			},
			{
				accessorKey: 'treeScore',
				header: t('servers.newyearTreeScore'),
				cell: ({ row }) => (
					<span className="font-mono font-semibold">
						{row.original.treeScore.toLocaleString()}
					</span>
				),
				meta: { align: 'right' },
			},
			{
				accessorKey: 'eventScore',
				header: t('servers.newyearEventScore'),
				cell: ({ row }) => (
					<span className="font-mono font-semibold">
						{row.original.eventScore.toLocaleString()}
					</span>
				),
				meta: { align: 'right' },
			},
			{
				accessorKey: 'snowmanFeedRaw',
				header: t('servers.newyearSnowman'),
				cell: ({ row }) => (
					<span className="font-mono font-semibold">
						{row.original.snowmanFeedRaw.toLocaleString()}
					</span>
				),
				meta: { align: 'right' },
			},
		],
		[t]
	)

	const { table } = useTableSort(rows, columns, [
		{ id: 'position', desc: false },
	])

	const totalPages = Math.max(
		1,
		Math.ceil((data?.count ?? 0) / NEWYEAR_PAGE_SIZE)
	)

	return (
		<section className="mx-auto max-w-380 space-y-8 px-4 pt-32 pb-12 sm:px-6">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<h1
					className={`${mtsExtended.className} text-[28px] leading-none font-semibold`}
				>
					{t('servers.newyear')}
				</h1>
				<Tabs.Root
					onValueChange={(value) => {
						setRegion(value)
						setPage(1)
					}}
					value={region}
				>
					<Tabs.List className="ring-primary/30 ring-2">
						{NEWYEAR_REGIONS.map((item) => (
							<Tabs.Trigger key={item} value={item}>
								{item}
							</Tabs.Trigger>
						))}
					</Tabs.List>
				</Tabs.Root>
			</div>

			<div className="flex flex-wrap items-center justify-between gap-3">
				<span className="text-muted-foreground text-sm">
					{t('servers.newyearGrowthPeriod')}
				</span>
				<Tabs.Root
					onValueChange={(value) =>
						setMetricsPeriod(value as NewYearMetricsPeriod)
					}
					value={metricsPeriod}
				>
					<Tabs.List className="ring-primary/30 ring-2">
						{NEWYEAR_METRIC_PERIODS.map((item) => (
							<Tabs.Trigger key={item.value} value={item.value}>
								{t(item.label)}
							</Tabs.Trigger>
						))}
					</Tabs.List>
				</Tabs.Root>
			</div>

			<div className="grid gap-4 md:grid-cols-3">
				<MetricCard
					errorText={t('servers.newyearError')}
					failed={metricsFailed}
					loading={metricsLoading}
					title={t('servers.newyearTopMetric')}
				>
					{metrics?.top ? (
						<div className="space-y-2">
							<div className="truncate text-lg font-semibold">
								{metrics.top.nickname}
							</div>
							<div className="text-primary font-mono text-2xl font-semibold">
								{metrics.top.score.toLocaleString()}
							</div>
							<div className="text-muted-foreground flex items-center gap-1 text-sm">
								<span>{t('servers.newyearGrowth')}:</span>
								<GrowthValue
									value={
										metrics.top.growth[metricsPeriod]
									}
								/>
							</div>
						</div>
					) : (
						<span className="text-muted-foreground">—</span>
					)}
				</MetricCard>
				<MetricCard
					errorText={t('servers.newyearError')}
					failed={metricsFailed}
					loading={metricsLoading}
					title={t('servers.newyearTop250')}
				>
					<CohortMetricContent
						metric={metrics?.top250}
						period={metricsPeriod}
					/>
				</MetricCard>
				<MetricCard
					errorText={t('servers.newyearError')}
					failed={metricsFailed}
					loading={metricsLoading}
					title={t('servers.newyearTop1000')}
				>
					<CohortMetricContent
						metric={metrics?.top1000}
						period={metricsPeriod}
					/>
				</MetricCard>
			</div>

			<div className="bg-card ring-primary/50 md:bg-card/50 space-y-4 rounded-xl px-5 py-4 shadow-lg ring-2 md:backdrop-blur-md">
				<div className="flex flex-wrap items-center justify-between gap-3">
					<Input
						aria-label={t('servers.newyearSearch')}
						className="w-full sm:max-w-xs"
						label="servers.newyearSearch"
						onChange={(event) => {
							setSearch(event.target.value)
							setPage(1)
						}}
						value={search}
					/>
					{data?.updatedAt && !data.error ? (
						<span className="text-muted-foreground text-sm">
							{t('servers.newyearUpdated')}:{' '}
							{formatDate(data.updatedAt)}
						</span>
					) : null}
				</div>

				{isPending ? (
					<Skeleton className="h-96 w-full" />
				) : isError || data?.error ? (
					<span className="text-muted-foreground block">
						{t('servers.newyearError')}
					</span>
				) : (
					<>
						<Table.Root>
							<Table.Header>
								{table.getHeaderGroups().map((headerGroup) => (
									<Table.Row key={headerGroup.id}>
										{headerGroup.headers.map((header) => {
											const align = getColumnAlign(
												header.column
											)
											return header.column.getCanSort() ? (
												<Table.SortableHeader
													align={align}
													column={header.column}
													key={header.id}
												>
													{flexRender(
														header.column.columnDef
															.header,
														header.getContext()
													)}
												</Table.SortableHeader>
											) : (
												<Table.Head
													className={alignClass(
														align
													)}
													key={header.id}
												>
													{flexRender(
														header.column.columnDef
															.header,
														header.getContext()
													)}
												</Table.Head>
											)
										})}
									</Table.Row>
								))}
							</Table.Header>
							<Table.Body>
								{table.getRowModel().rows.length === 0 ? (
									<Table.Row>
										<Table.Cell
											className="text-muted-foreground text-center"
											colSpan={columns.length}
										>
											{t('servers.newyearEmpty')}
										</Table.Cell>
									</Table.Row>
								) : (
									table.getRowModel().rows.map((row) => (
										<Table.Row key={row.original.nickname}>
											{row
												.getVisibleCells()
												.map((cell) => (
													<Table.Cell
														className={alignClass(
															getColumnAlign(
																cell.column
															)
														)}
														key={cell.id}
													>
														{flexRender(
															cell.column
																.columnDef.cell,
															cell.getContext()
														)}
													</Table.Cell>
												))}
										</Table.Row>
									))
								)}
							</Table.Body>
						</Table.Root>
						<Pagination
							onPageChange={setPage}
							page={page}
							totalPages={totalPages}
						/>
					</>
				)}
			</div>
		</section>
	)
}
