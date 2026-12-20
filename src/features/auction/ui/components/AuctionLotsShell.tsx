'use client'

import { useTranslations } from 'next-intl'
import { Fragment, type ReactNode } from 'react'
import { Button } from '@/components/app-ui/button'
import { Card } from '@/components/app-ui/card'
import { Table } from '@/components/app-ui/table'
import { useModulesData } from '@/features/modules'
import { useAuctionControls } from '@/hooks/useAuctionControls'
import { cn } from '@/shared/lib/cn'
import type { ArtifactAdditional } from '@/utils/artUtils'
import type { SortableLot } from '../../lib/auction-sort'
import { AuctionControls } from './AuctionControls'

const alignClasses = {
	left: 'text-left',
	center: 'text-center',
	right: 'text-right',
} as const

export type LotColumn<T> = {
	key: string
	label: ReactNode
	className?: string
	align?: keyof typeof alignClasses
	width?: string
	render: (lot: T) => ReactNode
}

interface AuctionLotsShellProps<T> {
	data: T[]
	columns: LotColumn<T>[]
	hasMore?: boolean
	onLoadMore?: () => void
	renderDetails?: (lot: T) => ReactNode
}

export function AuctionLotsShell<
	T extends SortableLot & { additional?: ArtifactAdditional },
>({
	data,
	columns,
	hasMore,
	onLoadMore,
	renderDetails,
}: AuctionLotsShellProps<T>) {
	const t = useTranslations()
	useModulesData()

	const safeData = Array.isArray(data) ? data : []
	const controls = useAuctionControls(safeData)

	if (safeData.length === 0) {
		return (
			<div className="bg-card/40 ring-primary/15 rounded-xl px-4 py-8 text-center ring-1">
				<p className="text-muted-foreground text-sm font-semibold">
					{t('modals.builds.no_data')}
				</p>
			</div>
		)
	}

	return (
		<Card.Root className="gap-0 overflow-hidden p-0">
			<div className="border-primary/15 border-b p-3">
				<AuctionControls
					lots={safeData}
					onPriceChange={controls.setPrice}
					onSelectedModulesChange={controls.setSelectedModules}
					onSelectedRaritiesChange={controls.setSelectedRarities}
					onSortChange={controls.setSort}
					onSortDirectionToggle={controls.toggleSortDirection}
					price={controls.price}
					selectedModules={controls.selectedModules}
					selectedRarities={controls.selectedRarities}
					sort={controls.sort}
					sortDirection={controls.sortDirection}
				/>
			</div>

			<Table.Root
				className="table-fixed"
				containerClassName="max-h-[62vh] overflow-y-auto"
			>
				<Table.Header>
					<Table.Row className="hover:bg-transparent">
						{columns.map((column) => (
							<Table.Head
								className={cn(
									'bg-card sticky top-0 z-10',
									alignClasses[column.align ?? 'left'],
									column.className
								)}
								key={column.key}
								style={
									column.width
										? { width: column.width }
										: undefined
								}
							>
								{column.label}
							</Table.Head>
						))}
					</Table.Row>
				</Table.Header>

				<Table.Body>
					{controls.filteredSorted.map((lot, index) => {
						const details = renderDetails?.(lot)

						return (
							<Fragment key={index}>
								<Table.Row className="hover:bg-primary/5">
									{columns.map((column) => (
										<Table.Cell
											className={cn(
												alignClasses[
													column.align ?? 'left'
												],
												column.className,
												'font-mono font-semibold'
											)}
											key={column.key}
											style={
												column.width
													? { width: column.width }
													: undefined
											}
										>
											{column.render(lot)}
										</Table.Cell>
									))}
								</Table.Row>
								{details && (
									<Table.Row className="hover:bg-transparent">
										<Table.Cell
											className="p-0"
											colSpan={columns.length}
										>
											<div className="px-3 pb-3">
												{details}
											</div>
										</Table.Cell>
									</Table.Row>
								)}
							</Fragment>
						)
					})}
				</Table.Body>
			</Table.Root>

			{hasMore && onLoadMore && (
				<div className="border-primary/15 border-t p-3 text-center">
					<Button onClick={onLoadMore} size="sm" variant="outline">
						{t('items.auction.loadMore')}
					</Button>
				</div>
			)}
		</Card.Root>
	)
}
