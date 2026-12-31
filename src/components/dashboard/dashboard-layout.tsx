'use client'

import { useMutation, useQuery } from '@tanstack/react-query'
import { usePathname, useRouter } from 'next/navigation'
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import ItemSearchModal from '@/components/modals/item-search'
import { userQueries, userService } from '@/entities/user'
import { getQueryClient } from '@/providers/QueryProvider'
import { cn } from '@/shared/lib/cn'
import {
	COLLAPSED_WIDTH,
	DEFAULT_HORIZONTAL_SIZE,
	DEFAULT_LAYOUT,
	LAYOUT_STORAGE_KEY,
} from './config'
import { animateSidebarLayoutChange } from './layout-transition'
import { isVerticalDock, sanitiseLayout } from './layout-utils'
import {
	getActiveSpaceItemId,
	useSpaceItems,
	useSpaceNavItems,
} from './navigation'
import { DashboardSettingsProvider } from './settings-context'
import { SidebarPanel } from './sidebar-panel'
import { SpaceModal } from './space-modal'
import { useDashboardSpaces, usePersistentState } from './storage'
import type { Dock, SpaceItem, SpaceItemScope } from './types'
import { useSpaceManager } from './use-space-manager'

export function DashboardLayout({
	children,
	footer,
}: {
	children: ReactNode
	footer?: ReactNode
}) {
	const pathname = usePathname()
	const router = useRouter()
	const queryClient = getQueryClient()
	const { data: user } = useQuery(userQueries.getMe())
	const logoutMutation = useMutation({
		mutationFn: () => userService.deleteAllSessions(),
		onSuccess: () => {
			queryClient.clear()
			router.push('/auth')
		},
	})
	const spaceItems = useSpaceItems()
	const [layout, setLayout, layoutHydrated] = usePersistentState(
		LAYOUT_STORAGE_KEY,
		DEFAULT_LAYOUT,
		sanitiseLayout
	)
	const { spacesState, setSpacesState, activeSpace, hydrated } =
		useDashboardSpaces()
	const {
		spaceModalOpen,
		spaceModalSection,
		editingSpace,
		setActiveSpace,
		openCreateSpace,
		openEditSpace,
		openProfileSpace,
		handleSpaceModalOpenChange,
		deleteSpace,
		saveSpace,
	} = useSpaceManager({ spacesState, setSpacesState, activeSpace })
	const rootRef = useRef<HTMLDivElement>(null)
	const sidebarRef = useRef<HTMLDivElement>(null)
	const sidebarContentRef = useRef<HTMLDivElement>(null)
	const mainRef = useRef<HTMLDivElement>(null)
	const transitionCleanupRef = useRef<(() => void) | null>(null)
	const profilePromptSpaceRef = useRef<string | null>(null)

	const isMeRoute = pathname === '/me' || pathname.startsWith('/me/')
	const scope: SpaceItemScope = isMeRoute ? 'profile' : 'main'
	const scopeItems = useMemo(
		() => spaceItems.filter((item) => item.scope === scope),
		[spaceItems, scope]
	)
	const navItems = useSpaceNavItems(spaceItems, activeSpace, isMeRoute)
	const firstItem = navItems[0]?.id ?? ''
	const routeItemId = getActiveSpaceItemId(pathname, scopeItems)
	const [activeItem, setActiveItem] = useState(routeItemId || firstItem)

	useEffect(() => {
		setActiveItem(routeItemId || firstItem)
	}, [routeItemId, firstItem])

	const backHref = useMemo(() => {
		for (const id of activeSpace.items) {
			const item = spaceItems.find(
				(entry) => entry.scope === 'main' && entry.id === id
			)
			if (item) return item.href
		}
		return '/'
	}, [activeSpace.items, spaceItems])

	const backItem = useMemo<SpaceItem | null>(
		() =>
			isMeRoute
				? {
						id: '__space-back',
						label: 'К инструментам',
						icon: 'lucide:arrow-left',
						href: backHref,
						group: 'profile',
						external: false,
						scope: 'profile',
					}
				: null,
		[isMeRoute, backHref]
	)

	const isSettingsActive =
		pathname === '/settings' || pathname.startsWith('/settings/')

	const isVertical = isVerticalDock(layout.dock)
	const isTop = layout.dock === 'top'
	const isBottom = layout.dock === 'bottom'
	const collapsed = isVertical && layout.collapsed
	const tooltipPosition = layout.dock === 'right' ? 'left' : 'right'
	const collapseIcon =
		layout.dock === 'right'
			? collapsed
				? 'lucide:panel-right-open'
				: 'lucide:panel-right-close'
			: collapsed
				? 'lucide:panel-left-open'
				: 'lucide:panel-left-close'

	const transitionRefs = {
		rootRef,
		sidebarRef,
		sidebarContentRef,
		mainRef,
		cleanupRef: transitionCleanupRef,
	}

	const toggleCollapsed = () => {
		if (!isVertical) return
		animateSidebarLayoutChange(
			transitionRefs,
			() => {
				setLayout((current) => ({
					...current,
					collapsed: !current.collapsed,
				}))
			},
			{ fadeContent: true }
		)
	}

	const setDock = (dock: Dock) => {
		if (layout.dock === dock) return

		const fromVertical = isVerticalDock(layout.dock)
		const toVertical = isVerticalDock(dock)

		animateSidebarLayoutChange(
			transitionRefs,
			() => {
				const vertical = toVertical
				setLayout((current) => {
					const wasVertical = isVerticalDock(current.dock)
					if (vertical === wasVertical) return { ...current, dock }
					return {
						dock,
						size: vertical
							? DEFAULT_LAYOUT.size
							: DEFAULT_HORIZONTAL_SIZE,
						collapsed: current.collapsed,
					}
				})
			},
			{ crossAxis: fromVertical !== toVertical }
		)
	}

	useEffect(() => {
		if (!hydrated || !user || !user.onboarded) return
		if (!isMeRoute || pathname.startsWith('/me/onboarding')) return
		if (activeSpace.profileConfigured) return
		if (profilePromptSpaceRef.current === activeSpace.id) return
		profilePromptSpaceRef.current = activeSpace.id
		openProfileSpace(activeSpace.id)
	}, [
		hydrated,
		user,
		isMeRoute,
		pathname,
		activeSpace.id,
		activeSpace.profileConfigured,
		openProfileSpace,
	])

	const handleLogout = () => {
		logoutMutation.mutate()
	}

	const sidebarSize = isVertical
		? collapsed
			? COLLAPSED_WIDTH
			: layout.size
		: layout.size

	const sidebarSpacer = (
		<div
			aria-hidden="true"
			className={cn('hidden shrink-0 lg:block')}
			style={
				isVertical
					? { width: sidebarSize }
					: { width: '100%', height: sidebarSize }
			}
		/>
	)

	const sidebar = (
		<SidebarPanel
			activeItem={activeItem}
			activeSpace={activeSpace}
			backItem={backItem}
			collapsed={collapsed}
			collapseIcon={collapseIcon}
			isBottom={isBottom}
			isMeRoute={isMeRoute}
			isSettingsActive={isSettingsActive}
			isTop={isTop}
			isVertical={isVertical}
			layout={layout}
			loggingOut={logoutMutation.isPending}
			navItems={navItems}
			onActiveChange={setActiveSpace}
			onActiveItemChange={setActiveItem}
			onCreateSpace={openCreateSpace}
			onDeleteSpace={deleteSpace}
			onEditSpace={openEditSpace}
			onLogout={handleLogout}
			onOpenProfileSpace={openProfileSpace}
			onToggleCollapsed={toggleCollapsed}
			setLayout={setLayout}
			sidebarContentRef={sidebarContentRef}
			sidebarRef={sidebarRef}
			sidebarSize={sidebarSize}
			spacesState={spacesState}
			tooltipPosition={tooltipPosition}
			user={user ?? null}
		/>
	)

	return (
		<DashboardSettingsProvider layout={layout} setDock={setDock}>
			<div
				className={cn(
					'relative z-10 flex min-h-screen items-stretch gap-3 p-3',
					isVertical ? 'flex-row' : 'flex-col'
				)}
				data-layout-hydrated={layoutHydrated || undefined}
				data-sidebar-dock={layout.dock}
				ref={rootRef}
			>
				{layout.dock === 'left' || isTop ? (
					<>
						{sidebarSpacer}
						{sidebar}
					</>
				) : null}
				<div className="min-w-0 flex-1" ref={mainRef}>
					<main className="min-w-0 flex-1 py-8 lg:px-10 lg:py-10">
						{children}
					</main>
					{footer}
				</div>
				{layout.dock === 'right' || isBottom ? (
					<>
						{sidebar}
						{sidebarSpacer}
					</>
				) : null}

				<SpaceModal
					initialSection={spaceModalSection}
					onOpenChange={handleSpaceModalOpenChange}
					onSave={saveSpace}
					open={spaceModalOpen}
					space={editingSpace}
					spaceItems={spaceItems}
				/>
				<ItemSearchModal showDefaultTrigger={false} />
			</div>
		</DashboardSettingsProvider>
	)
}
