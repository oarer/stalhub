'use client'

import { Icon } from '@iconify/react'
import {
	type ButtonHTMLAttributes,
	forwardRef,
	type Ref,
} from 'react'
import { cn } from '@/shared/lib/cn'

export type ButtonVariant =
	| 'primary'
	| 'secondary'
	| 'outline'
	| 'bordered'
	| 'ghost'
	| 'shadow'
	| 'danger'
	| 'destructive'
	| 'none'
	| 'warning'
	| 'success'
	| 'info'
	| 'default'
	| 'exbo'
	| 'media'
	| 'stalhub'
	| 'button'

export type ButtonSize = 'sm' | 'md' | 'lg' | 'xl' | 'icon' | 'icon-sm'

type BaseButtonVariant =
	| 'primary'
	| 'secondary'
	| 'outline'
	| 'ghost'
	| 'danger'

type BaseButtonSize = 'sm' | 'md' | 'lg' | 'icon' | 'icon-sm'

const base =
	'smooth inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl font-semibold whitespace-nowrap focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-40'

const variants: Record<BaseButtonVariant, string> = {
	primary:
		'smooth bg-primary text-primary-foreground hover:text-primary ring-1 hover:bg-transparent',
	secondary:
		'border border-secondary bg-secondary/40 text-secondary-foreground hover:border-ring/60 hover:bg-accent',
	outline:
		'border border-border bg-transparent text-foreground/70 hover:bg-accent hover:text-accent-foreground',
	ghost: 'bg-transparent text-muted-foreground hover:bg-accent hover:text-accent-foreground',
	danger: 'border border-destructive/20 bg-destructive/10 text-destructive hover:border-destructive/40 hover:bg-destructive/15',
}

const sizes: Record<BaseButtonSize, string> = {
	sm: 'h-8 px-3 text-[0.625rem]',
	md: 'h-10 px-4 text-xs',
	lg: 'h-11 px-5 text-sm',
	icon: 'size-10 p-2.5',
	'icon-sm': 'size-8',
}

const variantMap: Record<ButtonVariant, BaseButtonVariant> = {
	primary: 'primary',
	secondary: 'secondary',
	outline: 'outline',
	bordered: 'outline',
	ghost: 'ghost',
	shadow: 'ghost',
	danger: 'danger',
	destructive: 'danger',
	none: 'ghost',
	warning: 'secondary',
	success: 'secondary',
	info: 'secondary',
	default: 'primary',
	exbo: 'secondary',
	media: 'secondary',
	stalhub: 'secondary',
	button: 'secondary',
}

const extraVariants: Partial<Record<ButtonVariant, string>> = {
	none: 'bg-transparent border-transparent',
	bordered:
		'border-primary/50 bg-primary/10 text-primary hover:bg-primary/15',
	warning:
		'border-warning/30 bg-warning/10 text-warning hover:border-warning/40 hover:bg-warning/15',
	success:
		'border-success/30 bg-success/10 text-success hover:border-success/40 hover:bg-success/15',
	info: 'border-info/30 bg-info/10 text-info hover:border-info/40 hover:bg-info/15',
}

const mapSize = (size: ButtonSize): BaseButtonSize =>
	size === 'xl' ? 'lg' : size

export function buttonClassName({
	variant = 'primary',
	size = 'md',
	className,
}: {
	variant?: ButtonVariant
	size?: ButtonSize
	className?: string
} = {}) {
	return cn(
		base,
		variants[variantMap[variant]],
		extraVariants[variant],
		sizes[mapSize(size)],
		className
	)
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: ButtonVariant
	size?: ButtonSize
	loading?: boolean
	ref?: Ref<HTMLButtonElement>
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
	function Button(
		{
			variant = 'primary',
			size = 'md',
			loading,
			disabled,
			children,
			className,
			type = 'button',
			...props
		},
		ref
	) {
		return (
			<button
				{...props}
				className={cn(
					buttonClassName({ variant, size, className }),
					loading && 'pointer-events-none opacity-80'
				)}
				disabled={loading || disabled}
				ref={ref}
				type={type}
			>
				{loading ? (
					<Icon
						className="animate-spin text-lg"
						icon="lucide:loader-circle"
					/>
				) : (
					children
				)}
			</button>
		)
	}
)

export function buttonVariants({
	variant = 'primary',
	size = 'md',
	className,
}: {
	variant?: ButtonVariant
	size?: Exclude<ButtonSize, 'icon' | 'icon-sm'>
	className?: string
} = {}) {
	return buttonClassName({ variant, size, className })
}
