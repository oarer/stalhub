import type { ButtonHTMLAttributes, Ref } from 'react'
import { cn } from '@/shared/lib/cn'

export type ButtonVariant =
	| 'primary'
	| 'secondary'
	| 'outline'
	| 'ghost'
	| 'danger'

export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon' | 'icon-sm'

const base =
	'smooth inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl font-semibold whitespace-nowrap focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-40'

const variants: Record<ButtonVariant, string> = {
	primary:
		'smooth bg-primary text-primary-foreground hover:text-primary ring-1 hover:bg-transparent',
	secondary:
		'border border-secondary bg-secondary/40 text-secondary-foreground hover:border-ring/60 hover:bg-accent',
	outline:
		'border border-border bg-transparent text-foreground/70 hover:bg-accent hover:text-accent-foreground',
	ghost: 'bg-transparent text-muted-foreground hover:bg-accent hover:text-accent-foreground',
	danger: 'border border-destructive/20 bg-destructive/10 text-destructive hover:border-destructive/40 hover:bg-destructive/15',
}

const sizes: Record<ButtonSize, string> = {
	sm: 'h-8 px-3 text-[0.625rem]',
	md: 'h-10 px-4 text-xs',
	lg: 'h-11 px-5 text-sm',
	icon: 'size-10 p-2.5',
	'icon-sm': 'size-8',
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: ButtonVariant
	size?: ButtonSize
	ref?: Ref<HTMLButtonElement>
}

export function buttonClassName({
	variant = 'primary',
	size = 'md',
	className,
}: {
	variant?: ButtonVariant
	size?: ButtonSize
	className?: string
} = {}) {
	return cn(base, variants[variant], sizes[size], className)
}

export function Button({
	className,
	variant = 'primary',
	size = 'md',
	type = 'button',
	...props
}: ButtonProps) {
	return (
		<button
			className={buttonClassName({ variant, size, className })}
			type={type}
			{...props}
		/>
	)
}
