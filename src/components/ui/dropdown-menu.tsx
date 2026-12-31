'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import {
	Dropdown,
	DropdownContent,
	DropdownItem,
	DropdownLabel,
	DropdownMenuItem,
	DropdownSeparator,
	DropdownTrigger,
} from './dropdown'
import { cn } from '@/shared/lib/cn'
import type {
	DropdownItem as LegacyDropdownItem,
	DropdownProps,
} from '@/types/ui/dropdown.type'

function renderContent(
	content: string | React.ReactNode,
	t: (key: string) => string
) {
	return typeof content === 'string' ? t(content) : content
}

function renderItems(
	items: LegacyDropdownItem[],
	t: (key: string) => string,
	prefix = ''
) {
	return items.map((item) => {
		const key = `${prefix}${item.key}`
		if (item.divider) {
			return <DropdownSeparator key={key} />
		}
		return (
			<div key={key}>
				{item.category ? (
					<DropdownLabel>
						{renderContent(item.category, t)}
					</DropdownLabel>
				) : null}
				{typeof item.content === 'string' ? (
					<DropdownItem disabled={item.disabled}>
						{renderContent(item.content, t)}
					</DropdownItem>
				) : (
					<DropdownMenuItem disabled={item.disabled}>
						{renderContent(item.content, t)}
					</DropdownMenuItem>
				)}
				{item.submenu?.length
					? renderItems(item.submenu, t, `${key}.`)
					: null}
			</div>
		)
	})
}

export function DropdownMenu({
	title,
	items,
	icon,
	placement = 'bottom-start',
	className,
	titleClass,
	variant = 'ghost',
	onlyIcon = false,
}: DropdownProps) {
	const t = useTranslations() as unknown as ((key: string) => string) & {
		has?: (key: string) => boolean
	}
	const translate = (key: string) =>
		t.has ? (t.has(key) ? t(key) : key) : t(key)
	const isPlacementTop = placement.startsWith('top')
	const isPlacementEnd = placement.endsWith('end')

	return (
		<Dropdown.Root>
			<DropdownTrigger
				className={cn(
					'border-border bg-card/50 text-foreground border px-3 py-2 text-[0.6875rem] font-semibold',
					variant === 'secondary' && 'bg-secondary/40',
					'px-3 py-2',
					titleClass
				)}
			>
				{icon ? (
					icon.startsWith('#') ||
					icon.startsWith('rgb') ||
					icon.startsWith('hsl') ? (
						<span
							aria-hidden="true"
							className="size-4 rounded-full"
							style={{ backgroundColor: icon }}
						/>
					) : (
						<Icon
							aria-hidden="true"
							className="size-4"
							icon={icon}
						/>
					)
				) : null}
				{!onlyIcon ? <span>{translate(title)}</span> : null}
				<Icon
					aria-hidden="true"
					className="text-muted-foreground size-3.5"
					icon="lucide:chevron-down"
				/>
			</DropdownTrigger>
			<DropdownContent
				align={isPlacementEnd ? 'end' : 'start'}
				className={cn(
					'max-w-[min(24rem,calc(100vw-2rem))] min-w-62 font-mono',
					className
				)}
				side={isPlacementTop ? 'top' : 'bottom'}
			>
				{renderItems(items, translate)}
			</DropdownContent>
		</Dropdown.Root>
	)
}

export default DropdownMenu
