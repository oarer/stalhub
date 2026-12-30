'use client'

import { Icon } from '@iconify/react'
import type { ReactNode } from 'react'
import { Card } from '@/components/app-ui/card'
import { cn } from '@/shared/lib/cn'

export function SettingsPanel({
	icon,
	title,
	description,
	danger = false,
	children,
}: {
	icon: string
	title: string
	description?: string
	danger?: boolean
	children: ReactNode
}) {
	return (
		<Card.Root className="flex flex-col gap-3 p-5 sm:p-7">
			<div className="flex items-start gap-3">
				<span className="border-border/70 text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-xl border bg-white/2">
					<Icon className="text-base" icon={icon} />
				</span>
				<div className="flex min-w-0 flex-col gap-1">
					<h2
						className={cn(
							'text-[0.8125rem]',
							danger ? 'text-destructive' : 'text-white'
						)}
					>
						{title}
					</h2>
					{description ? (
						<p className="text-muted-foreground max-w-2xl font-mono text-[0.625rem] leading-relaxed">
							{description}
						</p>
					) : null}
				</div>
			</div>
			<div className="flex flex-col gap-3">{children}</div>
		</Card.Root>
	)
}

export function SettingsPanelRow({
	title,
	description,
	danger = false,
	className,
	children,
}: {
	title: string
	description?: string
	danger?: boolean
	className?: string
	children?: ReactNode
}) {
	return (
		<div
			className={cn(
				'flex flex-col gap-3 border-b border-white/6 py-4 first:pt-0 last:border-b-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4',
				className
			)}
		>
			<div className="flex min-w-0 flex-col gap-1">
				<span
					className={cn(
						'text-[0.75rem]',
						danger ? 'text-destructive' : 'text-white/90'
					)}
				>
					{title}
				</span>
				{description ? (
					<span
						className={cn(
							'font-mono text-[0.625rem] leading-relaxed',
							danger
								? 'text-destructive/80'
								: 'text-muted-foreground'
						)}
					>
						{description}
					</span>
				) : null}
			</div>
			{children ? (
				<div className="flex shrink-0 items-center gap-2 sm:justify-end">
					{children}
				</div>
			) : null}
		</div>
	)
}
