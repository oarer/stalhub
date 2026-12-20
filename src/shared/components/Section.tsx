import { Icon } from '@iconify/react'
import { mtsWide } from '@/app/fonts'
import { cn } from '@/shared/lib/cn'

export function Section({
	icon,
	title,
	children,
	className,
	danger = false,
}: {
	icon?: string
	title?: string
	children: React.ReactNode
	className?: string
	danger?: boolean
}) {
	return (
		<div
			className={cn(
				'bg-card flex flex-col gap-2 rounded-xl px-5 py-4',
				className
			)}
		>
			{title && (
				<div
					className={cn(
						`${mtsWide.className} flex items-center gap-2 text-[15px] font-medium`,
						danger && 'text-destructive'
					)}
				>
					{icon && <Icon className="text-xl" icon={icon} />}
					{title}
				</div>
			)}
			<div className="mt-2">{children}</div>
		</div>
	)
}
