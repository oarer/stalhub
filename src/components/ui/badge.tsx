import type { HTMLAttributes } from 'react'
import { cn } from '@/shared/lib/cn'

export type BadgeVariant =
	| 'primary'
	| 'secondary'
	| 'outline'
	| 'success'
	| 'warning'
	| 'info'
	| 'danger'

const variants: Record<BadgeVariant, string> = {
	primary: 'border-transparent bg-primary/10 text-primary',
	secondary: 'border-border bg-card text-muted-foreground',
	outline: 'border-border bg-transparent text-foreground/70',
	success: 'border-success/30 bg-success/10 text-success',
	warning: 'border-warning/30 bg-warning/10 text-warning',
	info: 'border-info/30 bg-info/10 text-info',
	danger: 'border-destructive/30 bg-destructive/10 text-destructive',
}

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
	variant?: BadgeVariant
}

export function Badge({
	className,
	variant = 'primary',
	...props
}: BadgeProps) {
	return (
		<span
			className={cn(
				'inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-[Unbounded] text-[0.625rem] font-light whitespace-nowrap',
				variants[variant],
				className
			)}
			{...props}
		/>
	)
}
