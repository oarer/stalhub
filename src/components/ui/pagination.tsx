'use client'

import { Icon } from '@iconify/react'
import { Button } from './button'

export interface PaginationProps {
	page: number
	totalPages: number
	onPageChange: (page: number) => void
	labelClassName?: string
}

export function Pagination({
	page,
	totalPages,
	onPageChange,
	labelClassName = 'font-mono text-muted-foreground text-[0.6875rem] font-light',
}: PaginationProps) {
	const safeTotalPages =
		Number.isFinite(totalPages) && totalPages > 0
			? Math.floor(totalPages)
			: 1
	const currentPage = Number.isFinite(page)
		? Math.min(Math.max(1, Math.floor(page)), safeTotalPages)
		: 1

	if (safeTotalPages <= 1) return null

	return (
		<div className="flex items-center justify-center gap-2">
			<Button
				aria-label="Предыдущая страница"
				disabled={currentPage <= 1}
				onClick={() => onPageChange(currentPage - 1)}
				size="icon-sm"
				variant="outline"
			>
				<Icon icon="lucide:chevron-left" />
			</Button>
			<span className={labelClassName}>
				{currentPage} / {safeTotalPages}
			</span>
			<Button
				aria-label="Следующая страница"
				disabled={currentPage >= safeTotalPages}
				onClick={() => onPageChange(currentPage + 1)}
				size="icon-sm"
				variant="outline"
			>
				<Icon icon="lucide:chevron-right" />
			</Button>
		</div>
	)
}
