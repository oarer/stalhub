'use client'

import { Icon } from '@iconify/react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { AnimatePresence, motion, useDragControls } from 'motion/react'
import Image from 'next/image'
import NextLink from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
	type PointerEvent as ReactPointerEvent,
	useEffect,
	useMemo,
	useRef,
	useState,
} from 'react'
import { createPortal } from 'react-dom'
import { mtsExtended } from '@/app/fonts'
import UserAvatar from '@/components/app-ui/user-avatar'
import {
	getActiveSpaceItemId,
	type SpaceItemScope,
	SpaceModal,
	SpaceSwitcher,
	useDashboardSpaces,
	useSpaceItems,
	useSpaceNavItems,
} from '@/components/dashboard-sidebar'
import { openItemSearch } from '@/components/modals/item-search'
import { userQueries, userService } from '@/entities/user'
import { getQueryClient } from '@/providers/QueryProvider'
import { cn } from '@/shared/lib/cn'

export default function MobileHeader() {
	const pathname = usePathname()
	const router = useRouter()
	const queryClient = getQueryClient()
	const { data: user } = useQuery(userQueries.getMe())
	const { spacesState, setSpacesState, activeSpace } = useDashboardSpaces()
	const spaceItems = useSpaceItems()
	const [menuOpen, setMenuOpen] = useState(false)
	const [spaceModalOpen, setSpaceModalOpen] = useState(false)
	const [spaceModalSection, setSpaceModalSection] =
		useState<SpaceItemScope>('main')
	const [editingSpaceId, setEditingSpaceId] = useState<string | null>(null)
	const [mounted, setMounted] = useState(false)
	const dragControls = useDragControls()
	const panelRef = useRef<HTMLDivElement>(null)
	const dragStartRef = useRef<{
		pointerId: number
		x: number
		y: number
		active: boolean
	} | null>(null)

	const logoutMutation = useMutation({
		mutationFn: () => userService.deleteAllSessions(),
		onSuccess: () => {
			queryClient.clear()
			router.push('/auth')
		},
	})

	const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
		if (event.pointerType === 'mouse' && event.button !== 0) return
		dragStartRef.current = {
			pointerId: event.pointerId,
			x: event.clientX,
			y: event.clientY,
			active: false,
		}
	}

	const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
		const start = dragStartRef.current
		if (!start || start.active || start.pointerId !== event.pointerId)
			return
		if ((panelRef.current?.scrollTop ?? 0) > 0) return
		const deltaY = event.clientY - start.y
		const deltaX = Math.abs(event.clientX - start.x)
		if (deltaY > 8 && deltaY > deltaX) {
			start.active = true
			dragControls.start(event)
		}
	}

	const clearDragStart = () => {
		dragStartRef.current = null
	}

	useEffect(() => {
		setMounted(true)
	}, [])

	useEffect(() => {
		if (pathname) setMenuOpen(false)
	}, [pathname])

	useEffect(() => {
		if (!menuOpen) return
		const onKey = (event: KeyboardEvent) => {
			if (event.key === 'Escape') setMenuOpen(false)
		}
		const previous = document.body.style.overflow
		document.body.style.overflow = 'hidden'
		document.addEventListener('keydown', onKey)
		return () => {
			document.body.style.overflow = previous
			document.removeEventListener('keydown', onKey)
		}
	}, [menuOpen])

	const isSettingsActive =
		pathname === '/settings' || pathname.startsWith('/settings/')
	const isMeRoute = pathname === '/me' || pathname.startsWith('/me/')
	const scopeItems = useMemo(
		() =>
			spaceItems.filter(
				(item) => item.scope === (isMeRoute ? 'profile' : 'main')
			),
		[isMeRoute, spaceItems]
	)
	const items = useSpaceNavItems(spaceItems, activeSpace, isMeRoute)
	const activeId = getActiveSpaceItemId(pathname, scopeItems)
	const backHref = useMemo(() => {
		for (const id of activeSpace.items) {
			const item = spaceItems.find(
				(entry) => entry.scope === 'main' && entry.id === id
			)
			if (item) return item.href
		}
		return '/'
	}, [activeSpace.items, spaceItems])

	const setActiveSpace = (id: string) => {
		setSpacesState((current) => ({ ...current, activeId: id }))
	}

	const editingSpace = editingSpaceId
		? (spacesState.spaces.find((space) => space.id === editingSpaceId) ??
			null)
		: null

	const openCreateSpace = () => {
		setMenuOpen(false)
		setEditingSpaceId(null)
		setSpaceModalSection('main')
		setSpaceModalOpen(true)
	}

	const openEditSpace = (id = activeSpace.id) => {
		setMenuOpen(false)
		setEditingSpaceId(id)
		setSpaceModalSection('main')
		setSpaceModalOpen(true)
	}

	const openProfileSpace = (id = activeSpace.id) => {
		setMenuOpen(false)
		setEditingSpaceId(id)
		setSpaceModalSection('profile')
		setSpaceModalOpen(true)
	}

	const deleteSpace = (id: string) => {
		setSpacesState((current) => {
			if (current.spaces.length <= 1) return current
			const spaces = current.spaces.filter((space) => space.id !== id)
			return {
				spaces,
				activeId:
					current.activeId === id ? spaces[0].id : current.activeId,
			}
		})
	}

	const saveSpace = (
		name: string,
		items: string[],
		profileItems: string[]
	) => {
		if (editingSpaceId) {
			setSpacesState((current) => ({
				...current,
				spaces: current.spaces.map((space) =>
					space.id === editingSpaceId
						? {
								...space,
								name,
								items,
								profileItems,
								profileConfigured: true,
							}
						: space
				),
			}))
		} else {
			const id = `space-${Date.now().toString(36)}`
			setSpacesState((current) => ({
				spaces: [
					...current.spaces,
					{
						id,
						name,
						items,
						profileItems,
						profileConfigured: true,
					},
				],
				activeId: id,
			}))
		}
		setSpaceModalOpen(false)
		setEditingSpaceId(null)
	}

	const itemClassName = (isActive: boolean) =>
		cn(
			'smooth relative flex w-full cursor-pointer items-center gap-4 rounded-2xl px-4 py-3 text-left',
			isActive
				? 'ring-border bg-card text-card-foreground shadow-sm ring-1'
				: 'hover:bg-card text-white/50 hover:text-white'
		)
	const renderItemLabel = (label: string, isActive: boolean) => (
		<span
			className={cn(
				'relative z-10 flex-1 truncate text-xs',
				isActive ? `${mtsExtended.className}` : 'font-semibold'
			)}
		>
			{label}
		</span>
	)

	return (
		<>
			<header className="border-border/60 bg-card/85 sticky top-3 z-40 mx-3 flex h-14 items-center justify-between gap-2 rounded-2xl border px-3 shadow-2xl shadow-black/30 backdrop-blur-xl lg:hidden">
				<NextLink
					className="group flex min-w-0 shrink items-center gap-2.5"
					href="/"
				>
					<Image
						alt="Stalhub"
						className="size-5 shrink-0"
						height={20}
						src="/logo.svg"
						width={20}
					/>
					<span className="smooth truncate text-xs font-semibold text-white group-hover:text-white/80">
						stalhub
					</span>
				</NextLink>
				<div className="flex shrink-0 items-center gap-1.5">
					<button
						aria-label="Поиск"
						className="smooth text-muted-foreground hover:bg-card hover:text-foreground focus-visible:ring-ring flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl focus-visible:ring-2 focus-visible:outline-none"
						onClick={openItemSearch}
						type="button"
					>
						<Icon className="size-4" icon="lucide:search" />
					</button>
					<button
						aria-expanded={menuOpen}
						aria-label="Открыть меню"
						className="smooth border-border/60 hover:border-primary/40 focus-visible:ring-ring relative flex size-10 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl border bg-white/2 text-white/60 focus-visible:ring-2 focus-visible:outline-none"
						onClick={() => setMenuOpen(true)}
						type="button"
					>
						{user ? (
							<UserAvatar
								className="size-full rounded-xl"
								height={40}
								id={user.id}
								username={user.username}
								width={40}
							/>
						) : (
							<Icon className="size-[18px]" icon="lucide:menu" />
						)}
					</button>
				</div>
			</header>

			{mounted
				? createPortal(
						<AnimatePresence>
							{menuOpen
								? [
										<motion.button
											animate={{ opacity: 1 }}
											aria-label="Закрыть меню"
											className="bg-background/55 fixed inset-0 z-[9999] cursor-default backdrop-blur-[10px]"
											exit={{ opacity: 0 }}
											initial={{ opacity: 0 }}
											key="backdrop"
											onClick={() => setMenuOpen(false)}
											tabIndex={-1}
											transition={{
												duration: 0.3,
												ease: 'easeOut',
											}}
											type="button"
										/>,
										<motion.div
											animate={{ y: 0 }}
											aria-label="Меню"
											aria-modal="true"
											className="border-border/60 bg-card/95 fixed inset-x-0 bottom-0 z-[10000] max-h-[85dvh] w-full overflow-y-auto overscroll-contain rounded-t-3xl border-t px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl shadow-black/50 will-change-transform"
											drag="y"
											dragConstraints={{
												top: 0,
												bottom: 0,
											}}
											dragControls={dragControls}
											dragElastic={{
												top: 0,
												bottom: 0.75,
											}}
											dragListener={false}
											dragMomentum={false}
											exit={{ y: '100%' }}
											initial={{ y: '100%' }}
											key="panel"
											onDragEnd={(_, info) => {
												dragStartRef.current = null
												if (
													info.offset.y > 110 ||
													(info.velocity.y > 600 &&
														info.offset.y > 30)
												) {
													setMenuOpen(false)
												}
											}}
											onPointerCancel={clearDragStart}
											onPointerDown={handlePointerDown}
											onPointerMove={handlePointerMove}
											onPointerUp={clearDragStart}
											ref={panelRef}
											role="dialog"
											transition={{
												type: 'spring',
												stiffness: 360,
												damping: 34,
												mass: 0.8,
											}}
										>
											<div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/15" />
											<div className="mb-5 flex items-center justify-between">
												<span className="text-xs font-semibold text-white">
													Меню
												</span>
												<button
													aria-label="Закрыть меню"
													className="smooth text-muted-foreground hover:bg-card hover:text-foreground flex size-8 cursor-pointer items-center justify-center rounded-lg"
													onClick={() =>
														setMenuOpen(false)
													}
													type="button"
												>
													<Icon
														className="size-4"
														icon="lucide:x"
													/>
												</button>
											</div>

											<div className="mb-5">
												<SpaceSwitcher
													align="start"
													onActiveChange={
														setActiveSpace
													}
													onCreate={openCreateSpace}
													onDelete={deleteSpace}
													onEdit={openEditSpace}
													side="bottom"
													spacesState={spacesState}
												/>
											</div>

											<p
												className={`${mtsExtended.className} text-muted-foreground mb-2 ml-4 text-[0.625rem] tracking-widest uppercase`}
											>
												{isMeRoute
													? `${activeSpace.name} · Профиль`
													: activeSpace.name}
											</p>
											<nav
												aria-label={`Пункты пространства ${activeSpace.name}`}
												className="flex flex-col gap-1"
											>
												{isMeRoute ? (
													<NextLink
														className={itemClassName(
															false
														)}
														href={backHref}
														onClick={() =>
															setMenuOpen(false)
														}
													>
														<Icon
															className="relative z-10 size-4 shrink-0"
															icon="lucide:arrow-left"
														/>
														{renderItemLabel(
															'К инструментам',
															false
														)}
													</NextLink>
												) : null}
												{items.length === 0 ? (
													<div className="flex flex-col gap-1 px-4 text-[0.6875rem]">
														<p className="text-muted-foreground">
															{isMeRoute
																? activeSpace.profileConfigured
																	? 'Нет пунктов профиля'
																	: 'Пункты профиля не настроены'
																: 'Нет пунктов'}
														</p>
														{isMeRoute ? (
															<button
																className="text-primary w-fit cursor-pointer hover:underline"
																onClick={() =>
																	openProfileSpace(
																		activeSpace.id
																	)
																}
																type="button"
															>
																Настроить
															</button>
														) : null}
													</div>
												) : null}
												{items.map((item) => {
													const isActive =
														activeId === item.id
													const className =
														itemClassName(isActive)
													const content = (
														<>
															<Icon
																className="relative z-10 size-4 shrink-0"
																icon={item.icon}
															/>
															{renderItemLabel(
																item.label,
																isActive
															)}
														</>
													)

													if (item.external) {
														return (
															<a
																aria-current={
																	isActive
																		? 'page'
																		: undefined
																}
																className={
																	className
																}
																href={item.href}
																key={item.id}
																onClick={() =>
																	setMenuOpen(
																		false
																	)
																}
																rel="noopener noreferrer"
																target="_blank"
															>
																{content}
															</a>
														)
													}

													return (
														<NextLink
															aria-current={
																isActive
																	? 'page'
																	: undefined
															}
															className={
																className
															}
															href={item.href}
															key={item.id}
															onClick={() =>
																setMenuOpen(
																	false
																)
															}
														>
															{content}
														</NextLink>
													)
												})}
											</nav>

											{activeSpace.items.includes(
												'/settings'
											) ? null : (
												<div className="mt-4 border-t border-white/6 pt-4">
													<NextLink
														aria-current={
															isSettingsActive
																? 'page'
																: undefined
														}
														className={itemClassName(
															isSettingsActive
														)}
														href="/settings"
														onClick={() =>
															setMenuOpen(false)
														}
													>
														<Icon
															className="relative z-10 size-4 shrink-0"
															icon="lucide:settings"
														/>
														{renderItemLabel(
															'Настройки',
															isSettingsActive
														)}
													</NextLink>
												</div>
											)}

											{user ? (
												<div className="mt-4 flex items-center gap-3 rounded-2xl border border-white/5 bg-white/2 p-3">
													<div className="relative size-9 shrink-0 overflow-hidden rounded-xl">
														<UserAvatar
															className="size-9 rounded-xl"
															height={36}
															id={user.id}
															username={
																user.username
															}
															width={36}
														/>
													</div>
													<div className="flex min-w-0 flex-1 flex-col">
														<span className="truncate text-xs font-semibold text-white">
															{user.name ??
																user.username}
														</span>
														<span className="text-muted-foreground font-mono text-[0.625rem]">
															аккаунт
														</span>
													</div>
													<button
														aria-label="Выйти"
														className="smooth text-muted-foreground hover:bg-card hover:text-foreground flex size-9 cursor-pointer items-center justify-center rounded-xl"
														disabled={
															logoutMutation.isPending
														}
														onClick={() =>
															logoutMutation.mutate()
														}
														type="button"
													>
														<Icon
															className="size-4"
															icon="lucide:log-out"
														/>
													</button>
												</div>
											) : (
												<NextLink
													className="smooth bg-primary text-primary-foreground mt-4 flex items-center justify-center gap-2 rounded-2xl px-3 py-3 text-xs"
													href="/auth"
													onClick={() =>
														setMenuOpen(false)
													}
												>
													<Icon
														className="size-4"
														icon="lucide:log-in"
													/>
													Войти
												</NextLink>
											)}
										</motion.div>,
									]
								: null}
						</AnimatePresence>,
						document.body
					)
				: null}

			<SpaceModal
				initialSection={spaceModalSection}
				onOpenChange={(open) => {
					setSpaceModalOpen(open)
					if (!open) setEditingSpaceId(null)
				}}
				onSave={saveSpace}
				open={spaceModalOpen}
				space={editingSpace}
				spaceItems={spaceItems}
			/>
		</>
	)
}
