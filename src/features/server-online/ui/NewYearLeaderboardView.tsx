'use client'

import { useQuery } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { useMemo, useState } from 'react'
import { mtsExtended } from '@/app/fonts'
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
import { formatDate } from '@/lib/date'
import type { NewYearEntry } from '@/types/server-online.type'

const NEWYEAR_PAGE_SIZE = 100
const NEWYEAR_REGIONS = ['RU', 'EU'] as const

export default function NewYearLeaderboardView() {
	const t = useTranslations()
	const [region, setRegion] = useState('RU')
	const [page, setPage] = useState(1)
	const [search, setSearch] = useState('')

	const { data, isPending, isError } = useQuery(
		serverOnlineQueries.newyear(
			region.toLowerCase(),
			NEWYEAR_PAGE_SIZE,
			(page - 1) * NEWYEAR_PAGE_SIZE
		)
	)

	const rows = useMemo(() => {
		const players = data?.players ?? []
		const query = search.trim().toLowerCase()
		if (!query) return players
		return players.filter((entry) =>
			entry.nickname.toLowerCase().includes(query)
		)
	}, [data?.players, search])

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
						{search.trim() === '' ? (
							<Pagination
								onPageChange={setPage}
								page={page}
								totalPages={totalPages}
							/>
						) : null}
					</>
				)}
			</div>
		</section>
	)
}
