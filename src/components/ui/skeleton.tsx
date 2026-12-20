import type { ComponentProps } from 'react'
import { cn } from '@/shared/lib/cn'

export function Skeleton({ className, ...props }: ComponentProps<'div'>) {
	return (
		<div
			className={cn('bg-accent/60 animate-pulse rounded-xl', className)}
			{...props}
		/>
	)
}
