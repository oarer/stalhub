'use client'

import { Icon } from '@iconify/react'
import {
	type CellData,
	type Column as CoreColumn,
	type ColumnDef as CoreColumnDef,
	columnVisibilityFeature,
	createSortedRowModel,
	flexRender,
	type RowData,
	rowSortingFeature,
	type SortingState,
	tableFeatures,
	useTable,
} from '@tanstack/react-table'
import { useMemo, useState } from 'react'
import { cn } from '@/lib/cn'

const features = tableFeatures({
	columnVisibilityFeature,
	rowSortingFeature,
	sortedRowModel: createSortedRowModel(),
})

export type TableFeatures = typeof features

export type ColumnDef<
	TData extends RowData,
	TValue extends CellData = CellData,
> = CoreColumnDef<TableFeatures, TData, TValue>

type Column<
	TData extends RowData,
	TValue extends CellData = CellData,
> = CoreColumn<TableFeatures, TData, TValue>

export type ColumnAlign = 'left' | 'center' | 'right'

const alignClasses: Record<ColumnAlign, string> = {
	left: 'text-left',
	center: 'text-center',
	right: 'text-right',
}

export function getColumnAlign<TData extends RowData>(
	column: Column<TData>
): ColumnAlign {
	const meta = column.columnDef.meta as { align?: ColumnAlign } | undefined
	return meta?.align ?? 'left'
}

export function alignClass(align: ColumnAlign): string {
	return alignClasses[align]
}

function TableRoot({
	className,
	containerClassName,
	...props
}: React.ComponentProps<'table'> & { containerClassName?: string }) {
	return (
		<div
			className={cn(
				'relative w-full overflow-x-auto overflow-y-hidden',
				containerClassName
			)}
			data-slot="table-container"
		>
			<table
				className={cn('w-full caption-bottom text-sm', className)}
				data-slot="table"
				{...props}
			/>
		</div>
	)
}

function TableHeader({ className, ...props }: React.ComponentProps<'thead'>) {
	return (
		<thead
			className={cn('[&_tr]:border-b', className)}
			data-slot="table-header"
			{...props}
		/>
	)
}

function TableBody({ className, ...props }: React.ComponentProps<'tbody'>) {
	return (
		<tbody
			className={cn('[&_tr:last-child]:border-0', className)}
			data-slot="table-body"
			{...props}
		/>
	)
}

function TableFooter({ className, ...props }: React.ComponentProps<'tfoot'>) {
	return (
		<tfoot
			className={cn(
				'border-primary/20 bg-card/50 border-t font-medium [&>tr]:last:border-b-0',
				className
			)}
			data-slot="table-footer"
			{...props}
		/>
	)
}

function TableRow({ className, ...props }: React.ComponentProps<'tr'>) {
	return (
		<tr
			className={cn(
				'border-primary/20 hover:bg-card/50 data-[state=selected]:bg-card border-b transition-colors',
				className
			)}
			data-slot="table-row"
			{...props}
		/>
	)
}

function TableHead({ className, ...props }: React.ComponentProps<'th'>) {
	return (
		<th
			className={cn(
				'border-primary/20 h-10 border-r px-2 text-left align-middle text-[13px] font-medium whitespace-nowrap last:border-r-0 has-[[role=checkbox]]:pr-0 *:[[role=checkbox]]:translate-y-0.5',
				className
			)}
			data-slot="table-head"
			{...props}
		/>
	)
}

function TableCell({ className, ...props }: React.ComponentProps<'td'>) {
	return (
		<td
			className={cn(
				'border-primary/20 border-r p-2 whitespace-nowrap last:border-r-0 has-[[role=checkbox]]:pr-0 *:[[role=checkbox]]:translate-y-0.5',
				className
			)}
			data-slot="table-cell"
			{...props}
		/>
	)
}

function TableCaption({
	className,
	...props
}: React.ComponentProps<'caption'>) {
	return (
		<caption
			className={cn('mt-4 text-sm', className)}
			data-slot="table-caption"
			{...props}
		/>
	)
}

function SortableHeader<TData extends RowData>({
	column,
	align = 'left',
	className,
	children,
	...props
}: {
	column: Column<TData>
	align?: ColumnAlign
	children?: React.ReactNode
} & React.ComponentProps<'th'>) {
	if (!column?.getCanSort()) return null

	return (
		<th
			className={cn(
				'border-primary/20 hover:bg-accent cursor-pointer border-r p-2 transition-colors duration-500 select-none last:border-r-0',
				className
			)}
			onClick={column.getToggleSortingHandler()}
			{...props}
		>
			<div
				className={cn(
					'flex items-center gap-1',
					align === 'center' && 'justify-center',
					align === 'right' && 'justify-end'
				)}
			>
				{children}
				{{
					asc: <Icon className="h-4 w-4" icon="lucide:arrow-up" />,
					desc: <Icon className="h-4 w-4" icon="lucide:arrow-down" />,
				}[column.getIsSorted() as string] ?? (
					<Icon
						className="h-4 w-4 opacity-50"
						icon="lucide:chevrons-up-down"
					/>
				)}
			</div>
		</th>
	)
}

function useTableSort<TData extends RowData>(
	data: TData[],
	columns: ColumnDef<TData>[],
	initialSorting?: SortingState
) {
	const [sorting, setSorting] = useState<SortingState>(initialSorting ?? [])

	const table = useTable({
		features,
		data,
		columns,
		state: useMemo(() => ({ sorting }), [sorting]),
		onSortingChange: setSorting,
	})

	return { table, sorting, setSorting }
}

export const Table = {
	Root: TableRoot,
	Header: TableHeader,
	Body: TableBody,
	Footer: TableFooter,
	Head: TableHead,
	Row: TableRow,
	Cell: TableCell,
	Caption: TableCaption,
	SortableHeader,
	flexRender,
}

export { flexRender, useTableSort }
