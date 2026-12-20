'use client'

import { Icon } from '@iconify/react'
import Link from 'next/link'
import { type AnchorHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/shared/lib/cn'

export type LinkVariant =
	| 'default'
	| 'primary'
	| 'secondary'
	| 'outline'
	| 'bordered'
	| 'ghost'
	| 'shadow'
	| 'danger'
	| 'none'

export type LinkSize = 'sm' | 'md' | 'lg' | 'xl'

const variants: Record<LinkVariant, string> = {
	default: 'text-muted-foreground hover:text-foreground',
	primary:
		'bg-primary text-primary-foreground hover:text-primary border-2 border-primary hover:bg-transparent',
	secondary:
		'bg-secondary text-secondary-foreground hover:bg-accent shadow-sm',
	outline:
		'bg-transparent text-foreground ring-2 ring-border hover:bg-accent',
	bordered:
		'border-2 border-primary bg-transparent text-primary hover:bg-primary/10',
	ghost: 'bg-transparent text-muted-foreground hover:bg-accent hover:text-accent-foreground',
	shadow: 'bg-card text-card-foreground shadow-lg shadow-black/20 hover:-translate-y-0.5 hover:shadow-xl',
	danger: 'bg-card text-destructive ring-2 ring-destructive/40 hover:bg-destructive/10',
	none: 'hover:text-foreground',
}

const sizes: Record<LinkSize, string> = {
	sm: 'px-3 py-1.5 text-[0.625rem]',
	md: 'px-4 py-2 text-[0.6875rem]',
	lg: 'px-5 py-2.5 text-sm',
	xl: 'px-6 py-3 text-base',
}

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
	href: string
	disabled?: boolean
	external?: boolean
	externalIcon?: boolean
	loading?: boolean
	variant?: LinkVariant
	size?: LinkSize
}

export const CLink = forwardRef<HTMLAnchorElement, LinkProps>(
	(
		{
			children,
			className,
			variant = 'default',
			size = 'md',
			disabled = false,
			href,
			external,
			externalIcon = true,
			loading = false,
			...props
		},
		ref
	) => {
		const isExternal = external ?? /^https?:\/\//.test(href)

		return (
			<Link
				aria-disabled={disabled || loading}
				className={cn(
					'inline-flex cursor-pointer items-center justify-center rounded-xl font-[Unbounded] font-light transition-all duration-300 ease-in-out',
					variants[variant],
					sizes[size],
					(disabled || loading) && 'pointer-events-none opacity-50',
					loading && 'cursor-not-allowed',
					className
				)}
				href={href}
				ref={ref}
				rel={isExternal ? 'noopener noreferrer' : undefined}
				target={isExternal ? '_blank' : undefined}
				{...props}
			>
				{loading ? (
					<Icon
						className="mr-2 size-4 animate-spin"
						icon="lucide:loader-circle"
					/>
				) : null}
				{children}
				{isExternal && externalIcon && !loading ? (
					<Icon
						className="ml-2 size-4 shrink-0"
						icon="lucide:external-link"
					/>
				) : null}
			</Link>
		)
	}
)

CLink.displayName = 'UI.CLink'

export { CLink as Link }
