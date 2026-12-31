'use client'

import { Icon } from '@iconify/react'
import Link from 'next/link'
import type { Notification } from '@/entities/user'
import { formatDate } from '@/lib/date'
import { cn } from '@/shared/lib/cn'

const NOTIFICATION_ICONS: Record<number, { icon: string; color: string }> = {
	0: { icon: 'lucide:info', color: 'text-primary' },
	1: { icon: 'lucide:alert-triangle', color: 'text-warning' },
	2: { icon: 'lucide:alert-circle', color: 'text-destructive' },
}

export function NotificationItem({
	notification,
	onClick,
	onDelete,
}: {
	notification: Notification
	onClick: () => void
	onDelete: () => void
}) {
	const style = NOTIFICATION_ICONS[notification.type] ?? NOTIFICATION_ICONS[0]

	const rowClassName = cn(
		'group flex items-start gap-3 border-b border-white/6 px-5 py-4 transition-colors last:border-b-0 sm:px-7',
		!notification.read && 'bg-primary/5',
		notification.link && 'cursor-pointer hover:bg-white/2'
	)

	const content = (
		<>
			<span
				className={cn(
					'border-border/70 flex size-10 shrink-0 items-center justify-center rounded-xl border bg-white/2',
					style.color
				)}
			>
				<Icon className="size-4" icon={style.icon} />
			</span>
			<div className="min-w-0 flex-1">
				<div className="flex items-center gap-2">
					<p className="text-[0.8125rem] font-semibold text-white">
						{notification.title}
					</p>
					{!notification.read && (
						<span className="bg-primary size-1.5 rounded-full" />
					)}
				</div>
				<p className="text-muted-foreground mt-1 text-xs leading-relaxed">
					{notification.content}
				</p>
				<p className="text-muted-foreground mt-2 flex items-center gap-2 font-mono text-[0.625rem]">
					<span>{notification.author}</span>
					<span>·</span>
					<span>
						{formatDate(notification.created_at, 'datetime')}
					</span>
				</p>
			</div>
			<button
				className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive flex shrink-0 items-center justify-center rounded-lg p-1.5 transition-colors"
				onClick={(e) => {
					e.stopPropagation()
					onDelete()
				}}
			>
				<Icon className="size-3.5" icon="lucide:x" />
			</button>
		</>
	)

	if (notification.link) {
		return (
			<Link
				className={rowClassName}
				href={notification.link}
				onClick={onClick}
			>
				{content}
			</Link>
		)
	}

	return (
		<div className={rowClassName} onClick={onClick}>
			{content}
		</div>
	)
}
