import type { HTMLAttributes } from 'react'
import { Badge as UiBadge } from '@/components/ui'
import { cn } from '@/shared/lib/cn'

export type BadgeVariant =
	| 'primary'
	| 'secondary'
	| 'danger'
	| 'success'
	| 'exbo'
	| 'media'
	| 'stalhub'
	| 'nsfw'
	| 'warning'
	| 'info'
	| 'outline'

const variantMap = {
	primary: 'primary',
	secondary: 'secondary',
	danger: 'danger',
	success: 'success',
	exbo: 'info',
	media: 'outline',
	stalhub: 'primary',
	nsfw: 'primary',
	warning: 'warning',
	info: 'info',
	outline: 'outline',
} as const

const extraVariants: Partial<Record<BadgeVariant, string>> = {
	exbo: 'border-info/30 bg-transparent text-info',
	media: 'border-[oklch(55%_0.22_300)] bg-transparent text-[oklch(65%_0.22_300)]',
	stalhub: 'border-primary/80 bg-primary/10 text-primary shadow-border/20 shadow-lg',
	nsfw: 'border-primary/50 bg-border/20 font-semibold text-primary',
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
		<UiBadge
			className={cn(extraVariants[variant], className)}
			variant={variantMap[variant]}
			{...props}
		/>
	)
}
