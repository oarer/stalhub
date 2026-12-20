'use client'

import { Icon } from '@iconify/react'
import { type ButtonHTMLAttributes, forwardRef } from 'react'
import {
	buttonClassName,
	Button as UiButton,
	type ButtonSize as UiButtonSize,
	type ButtonVariant as UiButtonVariant,
} from '@/components/ui'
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

const variantMap: Record<ButtonVariant, UiButtonVariant> = {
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

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: ButtonVariant
	size?: 'sm' | 'md' | 'lg' | 'xl' | 'icon' | 'icon-sm'
	loading?: boolean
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
			...props
		},
		ref
	) {
		const mappedSize: UiButtonSize = size === 'xl' ? 'lg' : size
		const buttonClass = cn(
			buttonClassName({
				variant: variantMap[variant],
				size: mappedSize,
				className: cn(extraVariants[variant], className),
			}),
			loading && 'pointer-events-none opacity-80'
		)

		return (
			<UiButton
				{...props}
				className={buttonClass}
				disabled={loading || disabled}
				ref={ref}
				size={mappedSize}
				variant={variantMap[variant]}
			>
				{loading ? (
					<Icon
						className="animate-spin text-lg"
						icon="lucide:loader-circle"
					/>
				) : (
					children
				)}
			</UiButton>
		)
	}
)

export function buttonVariants({
	variant = 'primary',
	size = 'md',
	className,
}: {
	variant?: ButtonVariant
	size?: 'sm' | 'md' | 'lg' | 'xl'
	className?: string
} = {}) {
	return buttonClassName({
		variant: variantMap[variant],
		size: size === 'xl' ? 'lg' : size,
		className: cn(extraVariants[variant], className),
	})
}
