import type { HTMLAttributes } from 'react'
import { cn } from '@/shared/lib/cn'

type BaseBadgeVariant =
	| 'primary'
	| 'secondary'
	| 'outline'
	| 'success'
	| 'warning'
	| 'info'
	| 'danger'

export type BadgeVariant =
	| BaseBadgeVariant
	| 'exbo'
	| 'media'
	| 'stalhub'
	| 'nsfw'

const variants: Record<BaseBadgeVariant, string> = {
	primary: 'border-transparent bg-primary/10 text-primary',
	secondary: 'border-border bg-card text-muted-foreground',
	outline: 'border-border bg-transparent text-foreground/70',
	success: 'border-success/30 bg-success/10 text-success',
	warning: 'border-warning/30 bg-warning/10 text-warning',
	info: 'border-info/30 bg-info/10 text-info',
	danger: 'border-destructive/30 bg-destructive/10 text-destructive',
}

const variantMap: Record<BadgeVariant, BaseBadgeVariant> = {
	primary: 'primary',
	secondary: 'secondary',
	outline: 'outline',
	success: 'success',
	warning: 'warning',
	info: 'info',
	danger: 'danger',
	exbo: 'info',
	media: 'outline',
	stalhub: 'primary',
	nsfw: 'primary',
}

const extraVariants: Partial<Record<BadgeVariant, string>> = {
	exbo: 'border-info/30 bg-transparent text-info',
	media: 'border-[oklch(55%_0.22_300)] bg-transparent text-[oklch(65%_0.22_300)]',
	stalhub:
		'border-primary/80 bg-primary/10 text-primary shadow-border/20 shadow-lg',
	nsfw: 'border-primary/50 bg-border/20 text-primary',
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
				'inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[0.625rem] font-semibold whitespace-nowrap',
				variants[variantMap[variant]],
				extraVariants[variant],
				className
			)}
			{...props}
		/>
	)
}
