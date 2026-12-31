'use client'

import { Icon } from '@iconify/react'
import { motion } from 'motion/react'
import NextLink from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import { mtsExtended } from '@/app/fonts'
import {
	Dropdown,
	DropdownContent,
	DropdownItem,
	DropdownLabel,
	DropdownTrigger,
	Tooltip,
} from '@/components/ui'
import { cn } from '@/shared/lib/cn'
import {
	HORIZONTAL_INDICATOR_ID,
	INDICATOR_TRANSITION,
	VERTICAL_INDICATOR_ID,
} from './config'
import type { SpaceItem } from './types'

export function SpaceNav({
	items,
	title,
	activeItem,
	onActiveItemChange,
	horizontal,
	collapsed = false,
	tooltipPosition = 'right',
	menuSide = 'bottom',
	backItem,
	emptyText = 'Нет пунктов',
	emptyActionLabel,
	onEmptyAction,
}: {
	items: SpaceItem[]
	title: string
	activeItem: string
	onActiveItemChange: (id: string) => void
	horizontal?: boolean
	collapsed?: boolean
	tooltipPosition?: 'left' | 'right'
	menuSide?: 'top' | 'bottom'
	backItem?: SpaceItem | null
	emptyText?: string
	emptyActionLabel?: string
	onEmptyAction?: () => void
}) {
	const router = useRouter()
	const displayItems = useMemo(
		() => (backItem ? [backItem, ...items] : items),
		[backItem, items]
	)
	const isItemActive = (item: SpaceItem) => item.id === activeItem
	const activate = (item: SpaceItem) => {
		if (backItem && item.id === backItem.id) return
		onActiveItemChange(item.id)
	}
	const selectItem = (item: SpaceItem) => {
		activate(item)
		if (item.external) {
			window.open(item.href, '_blank', 'noopener,noreferrer')
			return
		}
		router.push(item.href)
	}
	const indicatorId = horizontal
		? HORIZONTAL_INDICATOR_ID
		: VERTICAL_INDICATOR_ID

	const navRef = useRef<HTMLElement>(null)
	const measureRef = useRef<HTMLDivElement>(null)
	const [overflowState, setOverflowState] = useState<{
		visible: number
		more: boolean
	}>({ visible: displayItems.length, more: false })

	useEffect(() => {
		if (!horizontal) return
		const nav = navRef.current
		const measure = measureRef.current
		if (!nav || !measure) return

		if (displayItems.length === 0) {
			setOverflowState({ visible: 0, more: false })
			return
		}

		let cancelled = false
		const compute = () => {
			if (cancelled) return
			const available = nav.clientWidth - 8
			if (available <= 0) return

			const widths = Array.from(
				measure.querySelectorAll<HTMLElement>('[data-measure-item]'),
				(node) => node.getBoundingClientRect().width
			)
			const moreWidth =
				measure
					.querySelector<HTMLElement>('[data-measure-more]')
					?.getBoundingClientRect().width ?? 0
			const gap = 4
			const total = widths.reduce(
				(sum, width, index) => sum + width + (index > 0 ? gap : 0),
				0
			)

			let visible = widths.length
			let more = false
			if (total > available) {
				let used = 0
				visible = 0
				more = true
				for (let index = 0; index < widths.length; index++) {
					const next = used + (visible > 0 ? gap : 0) + widths[index]
					if (next + gap + moreWidth > available) break
					used = next
					visible += 1
				}
			}

			setOverflowState((current) =>
				current.visible === visible && current.more === more
					? current
					: { visible, more }
			)
		}

		compute()
		const observer = new ResizeObserver(compute)
		observer.observe(nav)
		document.fonts?.ready.then(compute).catch(() => {})
		return () => {
			cancelled = true
			observer.disconnect()
		}
	}, [horizontal, displayItems])

	const visibleCount = Math.min(overflowState.visible, displayItems.length)
	const showMore = overflowState.more && visibleCount < displayItems.length
	const visibleItems = showMore
		? displayItems.slice(0, visibleCount)
		: displayItems
	const overflowItems = showMore ? displayItems.slice(visibleCount) : []
	const overflowActive = overflowItems.some(isItemActive)

	if (horizontal) {
		const itemClassName = (isActive: boolean, extra?: string) =>
			cn(
				'smooth relative flex h-9 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl px-2.5 text-[0.75rem] transition-colors',
				isActive
					? 'text-card-foreground'
					: 'text-muted-foreground hover:bg-card/70 hover:text-foreground',
				extra
			)
		const moreClassName = (active: boolean, extra?: string) =>
			cn(
				'smooth relative flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2.5 text-[0.75rem] transition-colors',
				active
					? 'text-card-foreground'
					: 'text-muted-foreground hover:bg-card/70 hover:text-foreground',
				extra
			)
		const renderIndicator = () => (
			<motion.span
				className="ring-border bg-card pointer-events-none absolute inset-0 rounded-xl shadow-sm ring-1"
				layoutId={indicatorId}
				transition={INDICATOR_TRANSITION}
			/>
		)
		const renderLabel = (item: SpaceItem) => (
			<span
				className={cn(
					'relative z-10 whitespace-nowrap',
					mtsExtended.className
				)}
			>
				{item.label}
			</span>
		)

		return (
			<nav
				aria-label={`Пункты пространства ${title}`}
				className="flex min-w-0 flex-1 justify-center"
				ref={navRef}
			>
				<div className="border-border/60 bg-card/25 relative flex max-w-full items-center gap-1 rounded-2xl border p-1">
					<div
						aria-hidden="true"
						className="pointer-events-none invisible absolute inset-0 flex items-center gap-1 p-1"
						ref={measureRef}
					>
						{displayItems.map((item) => {
							const isActive = isItemActive(item)
							return (
								<span
									className={itemClassName(isActive)}
									data-measure-item
									key={item.id}
								>
									<Icon
										className="size-4 shrink-0"
										icon={item.icon}
									/>
									{renderLabel(item)}
								</span>
							)
						})}
						<span
							className={moreClassName(false)}
							data-measure-more
						>
							<Icon
								className="size-4 shrink-0"
								icon="lucide:ellipsis"
							/>
							<span className="whitespace-nowrap">Ещё</span>
							<Icon
								className="size-3.5 shrink-0 opacity-60"
								icon="lucide:chevron-down"
							/>
						</span>
					</div>
					{items.length === 0 ? (
						<div className="flex items-center gap-2 px-3 text-[0.6875rem]">
							<p className="text-muted-foreground">{emptyText}</p>
							{emptyActionLabel && onEmptyAction ? (
								<button
									className="text-primary cursor-pointer hover:underline"
									onClick={onEmptyAction}
									type="button"
								>
									{emptyActionLabel}
								</button>
							) : null}
						</div>
					) : null}
					{visibleItems.map((item) => {
						const isActive = isItemActive(item)
						const className = itemClassName(isActive)
						const content = (
							<>
								{isActive ? renderIndicator() : null}
								<Icon
									className="relative z-10 size-4 shrink-0"
									icon={item.icon}
								/>
								{renderLabel(item)}
							</>
						)

						if (item.external) {
							return (
								<a
									className={className}
									href={item.href}
									key={item.id}
									onClick={() => activate(item)}
									rel="noopener noreferrer"
									target="_blank"
									title={item.label}
								>
									{content}
								</a>
							)
						}

						return (
							<NextLink
								aria-current={isActive ? 'page' : undefined}
								className={className}
								href={item.href}
								key={item.id}
								onClick={() => activate(item)}
								title={item.label}
							>
								{content}
							</NextLink>
						)
					})}
					{overflowItems.length > 0 ? (
						<Dropdown.Root className="shrink-0">
							<DropdownTrigger
								aria-label="Ещё пункты"
								className={moreClassName(overflowActive)}
							>
								{overflowActive ? renderIndicator() : null}
								<Icon
									className="relative z-10 size-4 shrink-0"
									icon="lucide:ellipsis"
								/>
								<span className="relative z-10 whitespace-nowrap">
									Ещё
								</span>
								<Icon
									className="relative z-10 size-3.5 shrink-0 opacity-60"
									icon="lucide:chevron-down"
								/>
							</DropdownTrigger>
							<DropdownContent
								align="end"
								className="w-52"
								side={menuSide}
							>
								<DropdownLabel>Ещё пункты</DropdownLabel>
								{overflowItems.map((item) => (
									<DropdownItem
										icon={<Icon icon={item.icon} />}
										key={item.id}
										onClick={() => selectItem(item)}
										selected={isItemActive(item)}
									>
										{item.label}
									</DropdownItem>
								))}
							</DropdownContent>
						</Dropdown.Root>
					) : null}
				</div>
			</nav>
		)
	}

	return (
		<nav
			className={cn(
				'-mx-3 flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto overscroll-contain px-3 py-1',
				collapsed && 'items-center'
			)}
		>
			<div
				className={cn(
					'flex w-full shrink-0 flex-col gap-3',
					collapsed && 'items-center'
				)}
			>
				{collapsed ? null : (
					<p
						className={`${mtsExtended.className} text-muted-foreground ml-4 text-[0.625rem] tracking-widest uppercase`}
					>
						{title}
					</p>
				)}
				<div
					className={cn(
						'flex flex-col gap-1',
						collapsed && 'items-center'
					)}
				>
					{items.length === 0 ? (
						<div
							className={cn(
								'flex flex-col gap-1',
								collapsed
									? 'items-center px-1 text-center'
									: 'px-4'
							)}
						>
							<p className="text-muted-foreground text-[0.6875rem]">
								{emptyText}
							</p>
							{emptyActionLabel && onEmptyAction ? (
								<button
									className="text-primary w-fit cursor-pointer text-[0.6875rem] hover:underline"
									onClick={onEmptyAction}
									type="button"
								>
									{emptyActionLabel}
								</button>
							) : null}
						</div>
					) : null}
					{displayItems.map((item) => {
						const isActive = isItemActive(item)
						const className = cn(
							'group smooth relative flex cursor-pointer items-center rounded-2xl text-left',
							collapsed
								? 'size-11 justify-center'
								: 'gap-4 px-4 py-2.5',
							isActive
								? 'text-card-foreground'
								: 'hover:bg-card text-white/50 hover:text-white'
						)
						const content = (
							<>
								{isActive ? (
									<motion.span
										className="ring-border bg-card pointer-events-none absolute inset-0 rounded-2xl shadow-sm ring-1"
										layoutId={indicatorId}
										transition={INDICATOR_TRANSITION}
									/>
								) : null}
								<Icon
									className={cn(
										'relative z-10',
										collapsed ? 'size-5' : undefined
									)}
									icon={item.icon}
								/>
								{collapsed ? null : (
									<span
										className={cn(
											'relative z-10 flex-1 text-xs',
											isActive
												? `${mtsExtended.className}`
												: 'font-semibold'
										)}
									>
										{item.label}
									</span>
								)}
							</>
						)
						const node = item.external ? (
							<a
								aria-label={collapsed ? item.label : undefined}
								className={className}
								href={item.href}
								key={item.id}
								onClick={() => activate(item)}
								rel="noopener noreferrer"
								target="_blank"
							>
								{content}
							</a>
						) : (
							<NextLink
								aria-current={isActive ? 'page' : undefined}
								aria-label={collapsed ? item.label : undefined}
								className={className}
								href={item.href}
								key={item.id}
								onClick={() => activate(item)}
							>
								{content}
							</NextLink>
						)

						if (!collapsed) return node

						return (
							<Tooltip.Root
								delay={150}
								key={item.id}
								position={tooltipPosition}
							>
								<Tooltip.Trigger asChild>
									{node}
								</Tooltip.Trigger>
								<Tooltip.Content>{item.label}</Tooltip.Content>
							</Tooltip.Root>
						)
					})}
				</div>
			</div>
		</nav>
	)
}
