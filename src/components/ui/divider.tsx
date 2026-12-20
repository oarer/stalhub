import type { HTMLAttributes } from 'react'
import { cn } from '@/shared/lib/cn'

export interface DividerProps extends HTMLAttributes<HTMLDivElement> {
	orientation?: 'horizontal' | 'vertical'
	decorative?: boolean
}

export function Divider({
	className,
	decorative = true,
	orientation = 'horizontal',
	...props
}: DividerProps) {
	return (
		<div
			aria-hidden={decorative || undefined}
			className={cn(
				'bg-border/70 shrink-0',
				orientation === 'horizontal'
					? 'h-px w-full'
					: 'w-px self-stretch',
				className
			)}
			data-orientation={orientation}
			role={decorative ? undefined : 'separator'}
			{...props}
		/>
	)
}
