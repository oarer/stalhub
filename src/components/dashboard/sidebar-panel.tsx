'use client'

import { Icon } from '@iconify/react'
import { motion } from 'motion/react'
import Image from 'next/image'
import NextLink from 'next/link'
import {
	type Dispatch,
	type PointerEvent as ReactPointerEvent,
	type RefObject,
	type SetStateAction,
	useRef,
	useState,
} from 'react'
import { DashboardProfileCard } from '@/components/dashboard-profile-card'
import { openItemSearch } from '@/components/modals/item-search'
import { Tooltip } from '@/components/ui'
import type { User } from '@/entities/user'
import { cn } from '@/shared/lib/cn'
import {
	INDICATOR_TRANSITION,
	MAX_HEIGHT,
	MAX_WIDTH,
	MIN_HEIGHT,
	MIN_WIDTH,
	VERTICAL_INDICATOR_ID,
} from './config'
import { clamp } from './layout-utils'
import { ProfileMenu } from './profile-menu'
import { SpaceNav } from './space-nav'
import { SpaceSwitcher } from './space-switcher'
import type { SidebarLayout, Space, SpaceItem, SpacesState } from './types'

export function SidebarPanel({
	layout,
	setLayout,
	collapsed,
	isVertical,
	isTop,
	isBottom,
	sidebarSize,
	tooltipPosition,
	collapseIcon,
	onToggleCollapsed,
	user,
	loggingOut,
	onLogout,
	spacesState,
	activeSpace,
	activeItem,
	onActiveItemChange,
	navItems,
	backItem,
	isMeRoute,
	isSettingsActive,
	onActiveChange,
	onCreateSpace,
	onEditSpace,
	onDeleteSpace,
	onOpenProfileSpace,
	sidebarRef,
	sidebarContentRef,
}: {
	layout: SidebarLayout
	setLayout: Dispatch<SetStateAction<SidebarLayout>>
	collapsed: boolean
	isVertical: boolean
	isTop: boolean
	isBottom: boolean
	sidebarSize: number
	tooltipPosition: 'left' | 'right'
	collapseIcon: string
	onToggleCollapsed: () => void
	user: User | null
	loggingOut: boolean
	onLogout: () => void
	spacesState: SpacesState
	activeSpace: Space
	activeItem: string
	onActiveItemChange: (id: string) => void
	navItems: SpaceItem[]
	backItem: SpaceItem | null
	isMeRoute: boolean
	isSettingsActive: boolean
	onActiveChange: (id: string) => void
	onCreateSpace: () => void
	onEditSpace: (id?: string) => void
	onDeleteSpace: (id: string) => void
	onOpenProfileSpace: (id?: string) => void
	sidebarRef: RefObject<HTMLDivElement | null>
	sidebarContentRef: RefObject<HTMLDivElement | null>
}) {
	const [resizing, setResizing] = useState(false)
	const dragRef = useRef<{ start: number; size: number } | null>(null)

	const startResize = (event: ReactPointerEvent<HTMLDivElement>) => {
		event.preventDefault()
		event.currentTarget.setPointerCapture(event.pointerId)
		dragRef.current = {
			start: isVertical ? event.clientX : event.clientY,
			size: layout.size,
		}
		setResizing(true)
	}

	const moveResize = (event: ReactPointerEvent<HTMLDivElement>) => {
		const drag = dragRef.current
		if (!drag) return
		const current = isVertical ? event.clientX : event.clientY
		const delta = current - drag.start
		let next = drag.size + delta
		if (layout.dock === 'right' || layout.dock === 'bottom')
			next = drag.size - delta
		setLayout((current) => ({
			...current,
			size: isVertical
				? clamp(next, MIN_WIDTH, MAX_WIDTH)
				: clamp(next, MIN_HEIGHT, MAX_HEIGHT),
		}))
	}

	const endResize = (event: ReactPointerEvent<HTMLDivElement>) => {
		dragRef.current = null
		setResizing(false)
		if (event.currentTarget.hasPointerCapture(event.pointerId)) {
			event.currentTarget.releasePointerCapture(event.pointerId)
		}
	}

	return (
		<div
			className={cn(
				'bg-card/85 border-border/60 fixed z-40 hidden shrink-0 flex-col rounded-3xl border shadow-2xl shadow-black/30 backdrop-blur-xl lg:flex',
				isVertical && 'top-3 h-[calc(100vh-1.5rem)]',
				layout.dock === 'left' && 'left-3',
				layout.dock === 'right' && 'right-3',
				isTop && 'top-3 right-3 left-3',
				isBottom && 'right-3 bottom-3 left-3'
			)}
			data-sidebar-collapsed={collapsed || undefined}
			ref={sidebarRef}
			style={
				isVertical ? { width: sidebarSize } : { height: sidebarSize }
			}
		>
			<div
				className={cn(
					'flex h-full min-h-0 min-w-0',
					isVertical
						? collapsed
							? 'flex-col gap-5 px-3 py-6'
							: 'flex-col gap-4 px-6 py-8'
						: 'flex-row items-center gap-3 px-5'
				)}
				ref={sidebarContentRef}
			>
				<div
					className={cn(
						'flex shrink-0 items-center',
						isVertical &&
							(collapsed
								? 'flex-col gap-3'
								: 'ml-1 justify-between gap-2')
					)}
				>
					<NextLink
						className={cn(
							'group flex min-w-0 items-center',
							isVertical ? 'gap-3' : 'shrink-0 gap-2'
						)}
						href="/"
					>
						<Image
							alt="Stalhub"
							className={isVertical ? 'size-5.5' : 'size-5'}
							height={isVertical ? 22 : 20}
							src="/logo.svg"
							width={isVertical ? 22 : 20}
						/>
						{collapsed ? null : (
							<span
								className={cn(
									'smooth truncate font-semibold text-white group-hover:text-white/80',
									isVertical ? 'text-sm' : 'text-xs'
								)}
							>
								stalhub
							</span>
						)}
					</NextLink>
					{isVertical ? (
						<div
							className={cn(
								'flex shrink-0 items-center',
								collapsed ? 'flex-col gap-3' : 'gap-1'
							)}
						>
							<Tooltip.Root
								delay={150}
								position={tooltipPosition}
							>
								<Tooltip.Trigger asChild>
									<button
										aria-label="Поиск"
										className="smooth text-muted-foreground hover:bg-card hover:text-foreground flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg"
										onClick={openItemSearch}
										type="button"
									>
										<Icon
											className="size-4"
											icon="lucide:search"
										/>
									</button>
								</Tooltip.Trigger>
								<Tooltip.Content>
									Поиск · Ctrl+К
								</Tooltip.Content>
							</Tooltip.Root>
							<Tooltip.Root
								delay={150}
								position={tooltipPosition}
							>
								<Tooltip.Trigger asChild>
									<button
										aria-label={
											collapsed
												? 'Развернуть панель'
												: 'Свернуть панель'
										}
										className="smooth text-muted-foreground hover:bg-card hover:text-foreground flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg"
										onClick={onToggleCollapsed}
										type="button"
									>
										<Icon
											className="size-4"
											icon={collapseIcon}
										/>
									</button>
								</Tooltip.Trigger>
								<Tooltip.Content>
									{collapsed
										? 'Развернуть панель'
										: 'Свернуть панель'}
								</Tooltip.Content>
							</Tooltip.Root>
						</div>
					) : null}
				</div>
				<span
					aria-hidden="true"
					className={cn(
						'bg-border h-6 w-px shrink-0',
						isVertical && 'hidden'
					)}
				/>
				<div
					className={cn(
						isVertical ? 'w-full' : 'w-40 shrink-0 xl:w-48'
					)}
				>
					<SpaceSwitcher
						align={
							collapsed && layout.dock === 'right'
								? 'end'
								: 'start'
						}
						compact={!isVertical}
						iconOnly={collapsed}
						onActiveChange={onActiveChange}
						onCreate={onCreateSpace}
						onDelete={onDeleteSpace}
						onEdit={onEditSpace}
						side={isBottom ? 'top' : 'bottom'}
						spacesState={spacesState}
						tooltipPosition={tooltipPosition}
					/>
				</div>
				<span
					aria-hidden="true"
					className={cn(
						'bg-border shrink-0',
						isVertical
							? collapsed
								? 'h-px w-8 self-center'
								: 'hidden'
							: 'h-6 w-px'
					)}
				/>
				<SpaceNav
					activeItem={activeItem}
					backItem={backItem}
					collapsed={collapsed}
					emptyActionLabel={isMeRoute ? 'Настроить' : undefined}
					emptyText={
						isMeRoute
							? activeSpace.profileConfigured
								? 'Нет пунктов профиля'
								: 'Пункты профиля не настроены'
							: 'Нет пунктов'
					}
					horizontal={!isVertical}
					items={navItems}
					menuSide={isBottom ? 'top' : 'bottom'}
					onActiveItemChange={onActiveItemChange}
					onEmptyAction={
						isMeRoute
							? () => onOpenProfileSpace(activeSpace.id)
							: undefined
					}
					title={
						isMeRoute
							? `${activeSpace.name} · Профиль`
							: activeSpace.name
					}
					tooltipPosition={tooltipPosition}
				/>
				{isVertical ? (
					<div
						className={cn(
							'border-border mt-auto flex shrink-0 flex-col gap-4 border-t pt-5',
							collapsed && 'items-center'
						)}
					>
						{collapsed ? (
							<Tooltip.Root
								delay={150}
								position={tooltipPosition}
							>
								<Tooltip.Trigger asChild>
									<NextLink
										aria-current={
											isSettingsActive
												? 'page'
												: undefined
										}
										aria-label="Настройки"
										className={cn(
											'smooth relative flex size-11 cursor-pointer items-center justify-center rounded-2xl',
											isSettingsActive
												? 'text-card-foreground'
												: 'text-muted-foreground hover:bg-card hover:text-foreground'
										)}
										href="/settings"
									>
										{isSettingsActive ? (
											<motion.span
												className="ring-border bg-card pointer-events-none absolute inset-0 rounded-2xl shadow-sm ring-1"
												layoutId={VERTICAL_INDICATOR_ID}
												transition={
													INDICATOR_TRANSITION
												}
											/>
										) : null}
										<Icon
											className="relative z-10 size-5"
											icon="lucide:settings"
										/>
									</NextLink>
								</Tooltip.Trigger>
								<Tooltip.Content>Настройки</Tooltip.Content>
							</Tooltip.Root>
						) : (
							<NextLink
								aria-current={
									isSettingsActive ? 'page' : undefined
								}
								className={cn(
									'smooth relative -mx-3 flex cursor-pointer items-center gap-4 self-stretch rounded-2xl px-4 py-2.5 text-left',
									isSettingsActive
										? 'text-card-foreground'
										: 'text-muted-foreground hover:bg-card hover:text-white'
								)}
								href="/settings"
							>
								{isSettingsActive ? (
									<motion.span
										className="ring-border bg-card pointer-events-none absolute inset-0 rounded-2xl shadow-sm ring-1"
										layoutId={VERTICAL_INDICATOR_ID}
										transition={INDICATOR_TRANSITION}
									/>
								) : null}
								<Icon
									className="relative z-10"
									icon="lucide:settings"
								/>
								<span className="relative z-10 text-xs font-semibold">
									Настройки
								</span>
							</NextLink>
						)}
						{collapsed ? (
							<ProfileMenu
								align={
									layout.dock === 'right' ? 'end' : 'start'
								}
								compact
								loggingOut={loggingOut}
								onLogout={onLogout}
								side="top"
								tooltipPosition={tooltipPosition}
								user={user}
							/>
						) : (
							<DashboardProfileCard
								loggingOut={loggingOut}
								onLogout={onLogout}
								user={user}
							/>
						)}
					</div>
				) : (
					<>
						<span
							aria-hidden="true"
							className="bg-border h-6 w-px shrink-0"
						/>
						<button
							aria-label="Поиск"
							className="smooth text-muted-foreground hover:bg-card hover:text-foreground flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl"
							onClick={openItemSearch}
							title="Поиск · Ctrl+К"
							type="button"
						>
							<Icon className="size-4" icon="lucide:search" />
						</button>
						<ProfileMenu
							loggingOut={loggingOut}
							onLogout={onLogout}
							side={isBottom ? 'top' : 'bottom'}
							user={user}
						/>
					</>
				)}
			</div>

			{collapsed ? null : (
				<div
					aria-hidden="true"
					className={cn(
						'absolute z-40 touch-none transition-colors',
						resizing ? 'bg-primary/60' : 'hover:bg-primary/40',
						isVertical && 'top-0 h-full w-1.5',
						layout.dock === 'left' &&
							'-right-0.5 cursor-col-resize',
						layout.dock === 'right' &&
							'-left-0.5 cursor-col-resize',
						!isVertical && 'left-0 h-1.5 w-full cursor-row-resize',
						isTop && '-bottom-0.5',
						isBottom && '-top-0.5'
					)}
					onPointerCancel={endResize}
					onPointerDown={startResize}
					onPointerMove={moveResize}
					onPointerUp={endResize}
				/>
			)}
		</div>
	)
}
