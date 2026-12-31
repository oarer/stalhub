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
import {
	type HTMLAttributes,
	type TdHTMLAttributes,
	type ThHTMLAttributes,
	useMemo,
	useState,
} from 'react'
import { cn } from '@/shared/lib/cn'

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

export interface TableProps extends HTMLAttributes<HTMLTableElement> {
	containerClassName?: string
}

export function TableRoot({ className, containerClassName, ...props }: TableProps) {
	return (
		<div className={cn('w-full overflow-auto', containerClassName)}>
			<table
				className={cn('w-full caption-bottom text-xs', className)}
				{...props}
			/>
		</div>
	)
}

export function TableHeader({
	className,
	...props
}: HTMLAttributes<HTMLTableSectionElement>) {
	return (
		<thead
			className={cn('[&_tr]:border-border/60 [&_tr]:border-b', className)}
			{...props}
		/>
	)
}

export function TableBody({
	className,
	...props
}: HTMLAttributes<HTMLTableSectionElement>) {
	return (
		<tbody
			className={cn('[&_tr:last-child]:border-0', className)}
			{...props}
		/>
	)
}

export function TableFooter({
	className,
	...props
}: HTMLAttributes<HTMLTableSectionElement>) {
	return (
		<tfoot
			className={cn('border-border/60 bg-accent/40 border-t', className)}
			{...props}
		/>
	)
}

export function TableRow({
	className,
	...props
}: HTMLAttributes<HTMLTableRowElement>) {
	return (
		<tr
			className={cn(
				'border-border/40 hover:bg-accent/30 data-[state=selected]:bg-accent border-b transition-colors',
				className
			)}
			{...props}
		/>
	)
}

export function TableHead({
	className,
	...props
}: ThHTMLAttributes<HTMLTableCellElement>) {
	return (
		<th
			className={cn(
				'text-muted-foreground h-9 px-3 text-left align-middle text-[0.5625rem] font-semibold tracking-widest uppercase',
				className
			)}
			{...props}
		/>
	)
}

export function TableCell({
	className,
	...props
}: TdHTMLAttributes<HTMLTableCellElement>) {
	return (
		<td
			className={cn(
				'px-3 py-2.5 align-middle font-mono text-[0.6875rem]',
				className
			)}
			{...props}
		/>
	)
}

export function TableCaption({
	className,
	...props
}: HTMLAttributes<HTMLTableCaptionElement>) {
	return (
		<caption
			className={cn(
				'text-muted-foreground mt-3 text-[0.625rem]',
				className
			)}
			{...props}
		/>
	)
}

export function SortableHeader<TData extends RowData>({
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
				'text-muted-foreground hover:bg-accent/40 cursor-pointer p-3 text-left align-middle text-[0.5625rem] font-semibold tracking-widest uppercase transition-colors select-none',
				alignClasses[align],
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
					asc: <Icon className="size-3.5" icon="lucide:arrow-up" />,
					desc: (
						<Icon className="size-3.5" icon="lucide:arrow-down" />
					),
				}[column.getIsSorted() as string] ?? (
					<Icon
						className="size-3.5 opacity-50"
						icon="lucide:chevrons-up-down"
					/>
				)}
			</div>
		</th>
	)
}

export function useTableSort<TData extends RowData>(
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

export { flexRender }
