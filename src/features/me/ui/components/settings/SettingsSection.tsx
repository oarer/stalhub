import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

export function SettingsSection({
	title,
	description,
	children,
	className,
	danger = false,
}: {
	title: string
	description?: string
	children: ReactNode
	className?: string
	danger?: boolean
}) {
	return (
		<section
			className={cn(
				'border-border/60 grid gap-6 border-t px-5 py-7 first:border-t-0 sm:px-7 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10',
				className
			)}
		>
			<div className="flex flex-col gap-2">
				<h2
					className={cn(
						'text-[0.8125rem]',
						danger ? 'text-destructive' : 'text-white'
					)}
				>
					{title}
				</h2>
				{description ? (
					<p className="text-muted-foreground max-w-52 font-mono text-[0.6875rem] leading-relaxed">
						{description}
					</p>
				) : null}
			</div>
			<div className="min-w-0">{children}</div>
		</section>
	)
}
