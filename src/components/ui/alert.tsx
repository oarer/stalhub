import { Icon } from '@iconify/react'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

export type AlertVariant =
	| 'default'
	| 'info'
	| 'success'
	| 'warning'
	| 'destructive'

const variants: Record<AlertVariant, string> = {
	default: 'border-border bg-card text-card-foreground',
	info: 'border-info/30 bg-info/10 text-foreground [--alert-icon:var(--info)]',
	success:
		'border-success/30 bg-success/10 text-foreground [--alert-icon:var(--success)]',
	warning:
		'border-warning/30 bg-warning/10 text-foreground [--alert-icon:var(--warning)]',
	destructive:
		'border-destructive/30 bg-destructive/10 text-foreground [--alert-icon:var(--destructive)]',
}

const icons: Record<AlertVariant, string> = {
	default: 'lucide:info',
	info: 'lucide:info',
	success: 'lucide:circle-check',
	warning: 'lucide:triangle-alert',
	destructive: 'lucide:circle-x',
}

export interface AlertRootProps extends ComponentProps<'div'> {
	variant?: AlertVariant
	icon?: string | false
	dismissible?: boolean
	onDismiss?: () => void
}

export function AlertRoot({
	className,
	variant = 'default',
	icon,
	dismissible,
	onDismiss,
	children,
	...props
}: AlertRootProps) {
	const resolvedIcon = icon === false ? null : (icon ?? icons[variant])

	return (
		<div
			className={cn(
				'relative grid w-full grid-cols-[1.25rem_1fr] items-start gap-x-3 gap-y-1 rounded-xl border px-4 py-3 text-sm',
				variants[variant],
				className
			)}
			role="alert"
			{...props}
		>
			{resolvedIcon ? (
				<Icon
					aria-hidden="true"
					className="mt-0.5 text-lg text-(--alert-icon)"
					icon={resolvedIcon}
				/>
			) : (
				<span aria-hidden="true" />
			)}
			<div className="min-w-0">{children}</div>
			{dismissible ? (
				<button
					aria-label="Закрыть"
					className="text-muted-foreground hover:text-foreground focus-visible:ring-ring absolute top-2.5 right-2.5 cursor-pointer rounded p-0.5 opacity-60 transition-opacity hover:opacity-100 focus-visible:ring-2 focus-visible:outline-none"
					onClick={onDismiss}
					type="button"
				>
					<Icon
						aria-hidden="true"
						className="size-4"
						icon="lucide:x"
					/>
				</button>
			) : null}
		</div>
	)
}

export function AlertTitle({ className, ...props }: ComponentProps<'p'>) {
	return (
		<p
			className={cn('text-[0.8125rem] leading-5', className)}
			{...props}
		/>
	)
}

export function AlertDescription({
	className,
	...props
}: ComponentProps<'div'>) {
	return (
		<div
			className={cn(
				'text-muted-foreground text-[0.6875rem]',
				className
			)}
			{...props}
		/>
	)
}

export interface AlertProps extends Omit<AlertRootProps, 'children' | 'title'> {
	title?: ReactNode
	description?: ReactNode
	children?: ReactNode
}

export function AlertBanner({ title, description, children, ...props }: AlertProps) {
	return (
		<AlertRoot {...props}>
			{title ? <AlertTitle>{title}</AlertTitle> : null}
			{description ? (
				<AlertDescription>{description}</AlertDescription>
			) : null}
			{children}
		</AlertRoot>
	)
}

export const Alert = {
	Root: AlertRoot,
	Title: AlertTitle,
	Description: AlertDescription,
}
