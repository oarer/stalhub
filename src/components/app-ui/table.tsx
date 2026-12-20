import {
	Table as TableRoot,
	TableBody,
	TableCell,
	TableCaption,
	TableFooter,
	TableHead,
	TableHeader,
	TableRow,
	SortableHeader,
	flexRender,
} from '@/components/ui'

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

export {
	flexRender,
	useTableSort,
	getColumnAlign,
	alignClass,
	SortableHeader,
} from '@/components/ui'

export type {
	ColumnAlign,
	ColumnDef,
	TableFeatures,
} from '@/components/ui'
