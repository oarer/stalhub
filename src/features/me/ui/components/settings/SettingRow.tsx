import { Icon } from '@iconify/react'
import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

export function SettingRow({
	icon,
	title,
	description,
	children,
	childrenClassName,
}: {
	icon?: string | ReactNode
	title: string
	description?: string
	children?: ReactNode
	childrenClassName?: string
}) {
	return (
		<div className="flex flex-col gap-3 border-b border-white/6 py-4 first:pt-0 last:border-b-0 last:pb-0 sm:flex-row sm:items-center sm:gap-4">
			<div className="flex min-w-0 flex-1 items-start gap-3.5">
				{icon ? (
					<span className="border-border/70 text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-xl border bg-white/2">
						{typeof icon === 'string' ? (
							<Icon className="text-base" icon={icon} />
						) : (
							icon
						)}
					</span>
				) : null}
				<div className="flex min-w-0 flex-col gap-1">
					<span className="text-[0.75rem] text-white/90">
						{title}
					</span>
					{description ? (
						<span className="text-muted-foreground font-mono text-[0.625rem] leading-relaxed">
							{description}
						</span>
					) : null}
				</div>
			</div>
			{children ? (
				<div
					className={cn(
						'flex shrink-0 items-center gap-2 sm:justify-end',
						childrenClassName
					)}
				>
					{children}
				</div>
			) : null}
		</div>
	)
}
