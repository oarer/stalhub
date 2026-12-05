'use client'

import { Icon } from '@iconify/react'
import { Button } from '@/components/ui/Button'

export function Pagination({
	page,
	totalPages,
	onPageChange,
	labelClassName = 'font-medium font-mono text-muted-foreground text-sm',
}: {
	page: number
	totalPages: number
	onPageChange: (page: number) => void
	labelClassName?: string
}) {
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
				disabled={currentPage <= 1}
				onClick={() => onPageChange(currentPage - 1)}
				size="sm"
				variant="outline"
			>
				<Icon icon="lucide:chevron-left" />
			</Button>
			<span className={labelClassName}>
				{currentPage} / {safeTotalPages}
			</span>
			<Button
				disabled={currentPage >= safeTotalPages}
				onClick={() => onPageChange(currentPage + 1)}
				size="sm"
				variant="outline"
			>
				<Icon icon="lucide:chevron-right" />
			</Button>
		</div>
	)
}
