'use client'

import { Icon } from '@iconify/react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { motion } from 'motion/react'
import Image from 'next/image'
import NextLink from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import {
	createContext,
	type Dispatch,
	type ReactNode,
	type PointerEvent as ReactPointerEvent,
	type SetStateAction,
	useContext,
	useEffect,
	useMemo,
	useRef,
	useState,
} from 'react'
import { flushSync } from 'react-dom'
import { mtsExtended } from '@/app/fonts'
import UserAvatar from '@/components/app-ui/user-avatar'
import {
	Checkbox,
	Dropdown,
	DropdownContent,
	DropdownItem,
	DropdownLabel,
	DropdownSeparator,
	DropdownTrigger,
	Input,
	Modal,
	Tooltip,
	useDropdown,
} from '@/components/ui'
import {
	getGroupItems,
	NAV_STRUCTURE,
	type NavItem,
} from '@/constants/nav.const'
import { commissionQueries } from '@/entities/commission'
import { type User, userQueries, userService } from '@/entities/user'
import { filterTabsByRoles, tabGroups } from '@/features/me'
import { getQueryClient } from '@/providers/QueryProvider'
import { cn } from '@/shared/lib/cn'
import ItemSearchModal, { openItemSearch } from './modals/item-search'

export type Dock = 'left' | 'right' | 'top' | 'bottom'

export interface SidebarLayout {
	dock: Dock
	size: number
	collapsed: boolean
}

export interface Space {
	id: string
	name: string
	items: string[]
	profileItems: string[]
	profileConfigured: boolean
}

export interface SpacesState {
	spaces: Space[]
	activeId: string
}

export type SpaceItemScope = 'main' | 'profile'

export interface SpaceItem {
	id: string
	label: string
	icon: string
	href: string
	group: string
	external: boolean
	scope: SpaceItemScope
}

const LAYOUT_STORAGE_KEY = 'sidebar-layout'
export const SPACES_STORAGE_KEY = 'spaces'

const DEFAULT_LAYOUT: SidebarLayout = {
	dock: 'left',
	size: 304,
	collapsed: false,
}

const DEFAULT_MAIN_ITEMS = [
	'/calcs/builds/lite',
	'/calcs/ttk',
	'/builds',
	'/articles',
	'/arts',
	'/map',
	'/clans',
	'/player',
	'/items',
	'/dashboard',
]

export const DEFAULT_SPACES_STATE: SpacesState = {
	spaces: [
		{
			id: 'main',
			name: 'Основное',
			items: DEFAULT_MAIN_ITEMS,
			profileItems: [],
			profileConfigured: false,
		},
	],
	activeId: 'main',
}

export const DOCK_OPTIONS: { dock: Dock; label: string; icon: string }[] = [
	{ dock: 'left', label: 'Слева', icon: 'lucide:panel-left' },
	{ dock: 'right', label: 'Справа', icon: 'lucide:panel-right' },
	{ dock: 'top', label: 'Сверху', icon: 'lucide:panel-top' },
	{ dock: 'bottom', label: 'Снизу', icon: 'lucide:panel-bottom' },
]

const MIN_WIDTH = 240
const MAX_WIDTH = 460
const MIN_HEIGHT = 56
const MAX_HEIGHT = 110
const DEFAULT_HORIZONTAL_SIZE = 64
const COLLAPSED_WIDTH = 80

const VERTICAL_INDICATOR_ID = 'dashboard-active-page-vertical'
const HORIZONTAL_INDICATOR_ID = 'dashboard-active-page-horizontal'
const INDICATOR_TRANSITION = {
	type: 'spring' as const,
	stiffness: 420,
	damping: 34,
	mass: 0.7,
}

function isExternalHref(href: string) {
	return href.startsWith('http://') || href.startsWith('https://')
}

export function isHrefActive(pathname: string, href: string) {
	if (isExternalHref(href)) return false
	return href === '/'
		? pathname === '/'
		: pathname === href || pathname.startsWith(`${href}/`)
}

function isDock(value: unknown): value is Dock {
	return (
		value === 'left' ||
		value === 'right' ||
		value === 'top' ||
		value === 'bottom'
	)
}

function clamp(value: number, min: number, max: number) {
	return Math.min(Math.max(value, min), max)
}

function restoreStyle(el: HTMLElement, value: string | null) {
	if (value === null) el.removeAttribute('style')
	else el.setAttribute('style', value)
}

function sanitiseLayout(value: unknown): SidebarLayout {
	if (!value || typeof value !== 'object') return DEFAULT_LAYOUT
	const parsed = value as Partial<SidebarLayout>
	const dock = isDock(parsed.dock) ? parsed.dock : DEFAULT_LAYOUT.dock
	const isVertical = dock === 'left' || dock === 'right'
	const size =
		typeof parsed.size === 'number' && Number.isFinite(parsed.size)
			? clamp(
					parsed.size,
					isVertical ? MIN_WIDTH : MIN_HEIGHT,
					isVertical ? MAX_WIDTH : MAX_HEIGHT
				)
			: DEFAULT_LAYOUT.size
	return { dock, size, collapsed: parsed.collapsed === true }
}

export function sanitiseSpaces(value: unknown): SpacesState {
	if (!value || typeof value !== 'object') return DEFAULT_SPACES_STATE
	const parsed = value as Partial<SpacesState>
	const spaces = Array.isArray(parsed.spaces)
		? parsed.spaces
				.filter(
					(space): space is Space =>
						Boolean(space) &&
						typeof space === 'object' &&
						typeof (space as Space).id === 'string' &&
						typeof (space as Space).name === 'string' &&
						Array.isArray((space as Space).items)
				)
				.map((space) => ({
					id: space.id,
					name: space.name,
					items: space.items.filter((id) => typeof id === 'string'),
					profileItems: Array.isArray(space.profileItems)
						? space.profileItems.filter(
								(id) => typeof id === 'string'
							)
						: [],
					profileConfigured: space.profileConfigured === true,
				}))
		: []

	if (spaces.length === 0) return DEFAULT_SPACES_STATE

	const activeId = spaces.some((space) => space.id === parsed.activeId)
		? (parsed.activeId as string)
		: spaces[0].id

	return { spaces, activeId }
}

function usePersistentState<T>(
	key: string,
	fallback: T,
	sanitise: (value: unknown) => T
) {
	const [value, setValue] = useState<T>(fallback)
	const [hydrated, setHydrated] = useState(false)
	const syncEvent = `stalhub-persist:${key}`

	useEffect(() => {
		try {
			const raw = window.localStorage.getItem(key)
			if (raw) setValue(sanitise(JSON.parse(raw)))
		} catch {
			// Ignore unavailable or corrupted storage.
		}
		setHydrated(true)
	}, [key, sanitise])

	useEffect(() => {
		if (!hydrated) return
		try {
			const raw = JSON.stringify(value)
			window.localStorage.setItem(key, raw)
			window.dispatchEvent(new CustomEvent(syncEvent, { detail: raw }))
		} catch {
			// Ignore unavailable storage.
		}
	}, [key, hydrated, value, syncEvent])

	useEffect(() => {
		const sync = (event: Event) => {
			const raw =
				event instanceof CustomEvent
					? event.detail
					: event instanceof StorageEvent && event.key === key
						? event.newValue
						: null
			if (typeof raw !== 'string') return
			try {
				const next = sanitise(JSON.parse(raw))
				setValue((current) =>
					JSON.stringify(current) === JSON.stringify(next)
						? current
						: next
				)
			} catch {
				// Ignore malformed values.
			}
		}
		window.addEventListener(syncEvent, sync)
		window.addEventListener('storage', sync)
		return () => {
			window.removeEventListener(syncEvent, sync)
			window.removeEventListener('storage', sync)
		}
	}, [key, sanitise, syncEvent])

	return [value, setValue, hydrated] as [
		T,
		Dispatch<SetStateAction<T>>,
		boolean,
	]
}

export function useDashboardSpaces() {
	const [spacesState, setSpacesState, hydrated] = usePersistentState(
		SPACES_STORAGE_KEY,
		DEFAULT_SPACES_STATE,
		sanitiseSpaces
	)
	const activeSpace =
		spacesState.spaces.find((space) => space.id === spacesState.activeId) ??
		spacesState.spaces[0]

	return { spacesState, setSpacesState, activeSpace, hydrated }
}

function collectSpaceItems(
	items: NavItem[],
	group: string,
	t: ReturnType<typeof useTranslations>,
	acc: SpaceItem[],
	seen: Set<string>
) {
	for (const item of items) {
		if (
			item.href &&
			!item.disabled &&
			!seen.has(item.href) &&
			!isExternalHref(item.href)
		) {
			seen.add(item.href)
			acc.push({
				id: item.href,
				label: t(item.labelKey),
				icon: item.icon,
				href: item.href,
				group,
				external: isExternalHref(item.href),
				scope: 'main',
			})
		}
		if (item.submenu) collectSpaceItems(item.submenu, group, t, acc, seen)
	}
}

export function useSpaceItems() {
	const t = useTranslations()
	const { data: user } = useQuery(userQueries.getMe())
	const { data: capabilities } = useQuery(
		commissionQueries.capabilities(user?.id)
	)
	const roles = user?.roles

	return useMemo(() => {
		const items: SpaceItem[] = []
		const seen = new Set<string>()

		for (const group of NAV_STRUCTURE) {
			collectSpaceItems(getGroupItems(group), group.key, t, items, seen)
		}

		const profileSeen = new Set<string>()
		for (const group of filterTabsByRoles(
			tabGroups,
			roles ?? [],
			capabilities
		)) {
			for (const tab of group.items) {
				if (profileSeen.has(tab.href)) continue
				profileSeen.add(tab.href)
				items.push({
					id: tab.href,
					label: t(tab.title),
					icon: tab.icon,
					href: tab.href,
					group: group.label ?? 'profile',
					external: false,
					scope: 'profile',
				})
			}
		}

		return items
	}, [t, roles, capabilities])
}

export function useSpaceNavItems(
	spaceItems: SpaceItem[],
	space: Space,
	profile: boolean
) {
	const ids = profile ? space.profileItems : space.items

	return useMemo(() => {
		const scope = profile ? 'profile' : 'main'
		const scopeItems = spaceItems.filter((item) => item.scope === scope)
		return scopeItems.filter((item) => ids.includes(item.id))
	}, [spaceItems, ids, profile])
}

export function getActiveSpaceItemId(pathname: string, items: SpaceItem[]) {
	return (
		[...items]
			.filter((item) => isHrefActive(pathname, item.href))
			.sort((a, b) => b.href.length - a.href.length)[0]?.id ?? ''
	)
}

interface DashboardSettingsContextValue {
	layout: SidebarLayout
	setDock: (dock: Dock) => void
}

const DashboardSettingsContext =
	createContext<DashboardSettingsContextValue | null>(null)

export function useDashboardSettings() {
	const context = useContext(DashboardSettingsContext)
	if (!context)
		throw new Error(
			'useDashboardSettings must be used inside <DashboardLayout>'
		)
	return context
}

function ProfileMenu({
	user,
	onLogout,
	loggingOut,
	side,
	compact = false,
	tooltipPosition = 'right',
	align = 'end',
}: {
	user: User | null
	onLogout: () => void
	loggingOut?: boolean
	side: 'top' | 'bottom'
	compact?: boolean
	tooltipPosition?: 'left' | 'right'
	align?: 'start' | 'end'
}) {
	const router = useRouter()
	const displayName = user?.name ?? user?.username ?? 'Гость'

	const trigger = (
		<DropdownTrigger
			aria-label="Меню профиля"
			className={
				compact
					? 'border-border/60 bg-card/30 hover:border-primary/40 hover:bg-accent/40 flex size-11 items-center justify-center overflow-hidden rounded-xl border'
					: 'border-border/60 bg-card/30 hover:border-primary/40 hover:bg-accent/40 h-9 gap-1 rounded-xl border pr-1.5 pl-0.5'
			}
		>
			{user ? (
				<UserAvatar
					className="size-8 rounded-[0.625rem]"
					height={32}
					id={user.id}
					username={user.username}
					width={32}
				/>
			) : (
				<span className="text-muted-foreground flex size-8 items-center justify-center rounded-[0.625rem]">
					<Icon className="size-4" icon="lucide:user" />
				</span>
			)}
			{compact ? null : (
				<Icon
					className="text-muted-foreground size-3.5"
					icon="lucide:chevron-down"
				/>
			)}
		</DropdownTrigger>
	)

	return (
		<Dropdown.Root className="shrink-0">
			{compact ? (
				<Tooltip.Root delay={150} position={tooltipPosition}>
					<Tooltip.Trigger asChild>{trigger}</Tooltip.Trigger>
					<Tooltip.Content>{displayName}</Tooltip.Content>
				</Tooltip.Root>
			) : (
				trigger
			)}
			<DropdownContent align={align} className="w-56" side={side}>
				<DropdownLabel>{displayName}</DropdownLabel>
				{user ? (
					<DropdownItem
						icon={<Icon icon="lucide:user-round" />}
						onClick={() => router.push('/me')}
					>
						Профиль
					</DropdownItem>
				) : null}
				<DropdownItem
					icon={<Icon icon="lucide:settings" />}
					onClick={() => router.push('/settings')}
				>
					Настройки
				</DropdownItem>
				<DropdownSeparator />
				{user ? (
					<DropdownItem
						danger
						disabled={loggingOut}
						icon={<Icon icon="lucide:log-out" />}
						onClick={onLogout}
					>
						Выйти
					</DropdownItem>
				) : (
					<DropdownItem
						icon={<Icon icon="lucide:log-in" />}
						onClick={() => router.push('/auth')}
					>
						Войти
					</DropdownItem>
				)}
			</DropdownContent>
		</Dropdown.Root>
	)
}

function SpaceRow({
	space,
	selected,
	canDelete,
	onSelect,
	onEdit,
	onDelete,
}: {
	space: Space
	selected: boolean
	canDelete: boolean
	onSelect: () => void
	onEdit: () => void
	onDelete: () => void
}) {
	const { setOpen } = useDropdown()

	const actionClassName =
		'smooth text-muted-foreground hover:bg-background/70 hover:text-accent-foreground focus-visible:bg-background/70 focus-visible:text-accent-foreground flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md focus-visible:outline-none disabled:pointer-events-none disabled:opacity-30'

	return (
		<div className="group relative flex items-center">
			<DropdownItem
				aria-current={selected ? 'true' : undefined}
				className={cn(
					'w-full pr-16',
					selected && 'bg-accent text-accent-foreground'
				)}
				icon={<Icon icon="lucide:layers" />}
				onClick={onSelect}
			>
				{space.name}
			</DropdownItem>
			<div
				className={cn(
					'absolute inset-y-0 right-1 flex items-center gap-0.5 transition-opacity',
					selected
						? 'pointer-events-auto opacity-100'
						: 'pointer-events-none opacity-0 group-focus-within:pointer-events-auto group-focus-within:opacity-100 group-hover:pointer-events-auto group-hover:opacity-100'
				)}
			>
				<button
					aria-label={`Редактировать пространство ${space.name}`}
					className={actionClassName}
					onClick={() => {
						setOpen(false)
						onEdit()
					}}
					title="Редактировать"
					type="button"
				>
					<Icon className="size-3.5" icon="lucide:pencil" />
				</button>
				<button
					aria-label={`Удалить пространство ${space.name}`}
					className={cn(
						actionClassName,
						'hover:bg-destructive/10 hover:text-destructive'
					)}
					disabled={!canDelete}
					onClick={() => {
						setOpen(false)
						onDelete()
					}}
					title="Удалить"
					type="button"
				>
					<Icon className="size-3.5" icon="lucide:trash-2" />
				</button>
			</div>
		</div>
	)
}

export function SpaceSwitcher({
	spacesState,
	onActiveChange,
	onCreate,
	onEdit,
	onDelete,
	compact = false,
	iconOnly = false,
	side = 'bottom',
	tooltipPosition = 'right',
	align = 'start',
}: {
	spacesState: SpacesState
	onActiveChange: (id: string) => void
	onCreate: () => void
	onEdit?: (id: string) => void
	onDelete?: (id: string) => void
	compact?: boolean
	iconOnly?: boolean
	side?: 'top' | 'bottom'
	tooltipPosition?: 'left' | 'right'
	align?: 'start' | 'end'
}) {
	const activeSpace =
		spacesState.spaces.find((space) => space.id === spacesState.activeId) ??
		spacesState.spaces[0]

	const trigger = (
		<DropdownTrigger
			aria-label={`Пространство: ${activeSpace.name}`}
			className={
				iconOnly
					? 'border-secondary bg-secondary/40 hover:border-primary/40 hover:bg-accent/40 smooth flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border'
					: compact
						? 'border-border bg-card/60 hover:border-primary/40 hover:bg-accent/40 h-10 w-full rounded-xl border px-3 text-left'
						: 'border-secondary bg-secondary/40 min-h-11 w-full rounded-2xl border px-3 py-2.5 text-left hover:border-white/20 hover:bg-white/5 lg:min-h-0'
			}
		>
			<Icon className="size-4 shrink-0" icon="lucide:layers" />
			{iconOnly ? null : compact ? (
				<span className="min-w-0 flex-1 truncate font-mono text-[0.6875rem] tracking-wide">
					{activeSpace.name}
				</span>
			) : (
				<div className="flex min-w-0 flex-1 flex-col gap-0.5">
					<span className="text-muted-foreground text-[0.5rem] font-semibold tracking-widest uppercase">
						Пространство
					</span>
					<span className="truncate font-mono text-[0.6875rem] tracking-widest">
						{activeSpace.name}
					</span>
				</div>
			)}
			{iconOnly ? null : (
				<Icon
					className="text-muted-foreground shrink-0"
					icon="lucide:chevrons-up-down"
				/>
			)}
		</DropdownTrigger>
	)

	const canDelete = spacesState.spaces.length > 1

	return (
		<Dropdown.Root
			className={cn('w-full', iconOnly && 'flex justify-center')}
		>
			{iconOnly ? (
				<Tooltip.Root delay={150} position={tooltipPosition}>
					<Tooltip.Trigger asChild>{trigger}</Tooltip.Trigger>
					<Tooltip.Content>
						Пространство: {activeSpace.name}
					</Tooltip.Content>
				</Tooltip.Root>
			) : (
				trigger
			)}
			<DropdownContent
				align={align}
				className={iconOnly ? 'w-56' : 'w-full'}
				side={side}
			>
				<DropdownLabel>Пространства</DropdownLabel>
				{spacesState.spaces.map((space) => (
					<SpaceRow
						canDelete={canDelete}
						key={space.id}
						onDelete={() => onDelete?.(space.id)}
						onEdit={() => onEdit?.(space.id)}
						onSelect={() => onActiveChange(space.id)}
						selected={space.id === activeSpace.id}
						space={space}
					/>
				))}
				<DropdownSeparator />
				<DropdownItem
					icon={<Icon icon="lucide:plus" />}
					onClick={onCreate}
				>
					Создать пространство
				</DropdownItem>
			</DropdownContent>
		</Dropdown.Root>
	)
}

export function SpaceModal({
	open,
	onOpenChange,
	onSave,
	spaceItems,
	space,
	initialSection = 'main',
}: {
	open: boolean
	onOpenChange: (open: boolean) => void
	onSave: (name: string, items: string[], profileItems: string[]) => void
	spaceItems: SpaceItem[]
	space?: Space | null
	initialSection?: SpaceItemScope
}) {
	const [name, setName] = useState('')
	const [items, setItems] = useState<string[]>([])
	const [profileSelection, setProfileSelection] = useState<string[]>([])
	const [section, setSection] = useState<SpaceItemScope>('main')
	const isEditing = Boolean(space)

	const mainItems = useMemo(
		() => spaceItems.filter((item) => item.scope === 'main'),
		[spaceItems]
	)
	const profileItems = useMemo(
		() => spaceItems.filter((item) => item.scope === 'profile'),
		[spaceItems]
	)
	const mainItemsRef = useRef(mainItems)
	mainItemsRef.current = mainItems
	const profileItemsRef = useRef(profileItems)
	profileItemsRef.current = profileItems

	useEffect(() => {
		if (!open) return
		const availableMainIds = new Set(
			mainItemsRef.current.map((item) => item.id)
		)
		const availableProfileIds = new Set(
			profileItemsRef.current.map((item) => item.id)
		)
		setName(space?.name ?? '')
		setItems(
			space
				? space.items.filter((id) => availableMainIds.has(id))
				: mainItemsRef.current[0]
					? [mainItemsRef.current[0].id]
					: []
		)
		setProfileSelection(
			space
				? space.profileItems.filter((id) => availableProfileIds.has(id))
				: []
		)
		setSection(initialSection)
	}, [open, space, initialSection])

	const toggleItem = (id: string) => {
		const setter = section === 'profile' ? setProfileSelection : setItems
		setter((current) =>
			current.includes(id)
				? current.filter((item) => item !== id)
				: [...current, id]
		)
	}

	const submit = () => {
		const trimmed = name.trim()
		if (!trimmed) return
		onSave(trimmed, items, profileSelection)
	}

	const visibleItems = section === 'profile' ? profileItems : mainItems
	const selectedIds = section === 'profile' ? profileSelection : items

	return (
		<Modal.Root onOpenChange={onOpenChange} open={open}>
			<Modal.Content
				className="max-w-md"
				closeOnBackdrop
				fullScreen={false}
			>
				<Modal.Header>
					<Modal.Title>
						{isEditing
							? 'Редактировать пространство'
							: 'Новое пространство'}
					</Modal.Title>
					<Modal.Description>
						{isEditing
							? 'Измените название и пункты пространства.'
							: 'Выберите пункты, которые появятся в пространстве.'}
					</Modal.Description>
				</Modal.Header>
				<Modal.Body>
					<div className="flex flex-col gap-4 pt-2">
						<Input
							label="Название"
							onChange={(event) => setName(event.target.value)}
							placeholder="Например, Работа"
							value={name}
						/>
						<div
							aria-label="Раздел пространства"
							className="border-border/70 bg-background/40 grid grid-cols-2 gap-1 rounded-xl border p-1"
							role="tablist"
						>
							<button
								aria-selected={section === 'main'}
								className={cn(
									'smooth flex cursor-pointer items-center justify-center gap-2 rounded-lg px-3 py-2 text-[0.75rem]',
									section === 'main'
										? 'bg-accent text-white shadow-sm'
										: 'text-muted-foreground hover:text-white'
								)}
								onClick={() => setSection('main')}
								role="tab"
								type="button"
							>
								Основное
								<span className="text-muted-foreground font-mono text-[0.625rem]">
									{items.length}
								</span>
							</button>
							<button
								aria-selected={section === 'profile'}
								className={cn(
									'smooth flex cursor-pointer items-center justify-center gap-2 rounded-lg px-3 py-2 text-[0.75rem]',
									section === 'profile'
										? 'bg-accent text-white shadow-sm'
										: 'text-muted-foreground hover:text-white'
								)}
								onClick={() => setSection('profile')}
								role="tab"
								type="button"
							>
								Профиль
								<span className="text-muted-foreground font-mono text-[0.625rem]">
									{profileSelection.length}
								</span>
							</button>
						</div>
						<div className="flex flex-col gap-2">
							<span className="text-muted-foreground text-[0.5625rem] font-semibold tracking-widest uppercase">
								{section === 'profile'
									? 'Пункты личного кабинета'
									: 'Пункты'}
							</span>
							{section === 'profile' && (
								<p className="text-muted-foreground font-mono text-[0.625rem] leading-relaxed">
									Эти пункты отображаются в сайдбаре, когда вы
									находитесь в личном кабинете.
								</p>
							)}
							<div className="grid max-h-64 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
								{visibleItems.length === 0 ? (
									<p className="text-muted-foreground text-[0.6875rem]">
										Нет доступных пунктов
									</p>
								) : null}
								{visibleItems.map((item) => (
									<Checkbox
										checked={selectedIds.includes(item.id)}
										key={item.id}
										label={item.label}
										onCheckedChange={() =>
											toggleItem(item.id)
										}
									/>
								))}
							</div>
						</div>
					</div>
				</Modal.Body>
				<Modal.Footer>
					<Modal.Close>Отмена</Modal.Close>
					<Modal.Action disabled={!name.trim()} onClick={submit}>
						{isEditing ? 'Сохранить' : 'Создать'}
					</Modal.Action>
				</Modal.Footer>
			</Modal.Content>
		</Modal.Root>
	)
}

function SpaceNav({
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
	const [spaceModalOpen, setSpaceModalOpen] = useState(false)
	const [spaceModalSection, setSpaceModalSection] =
		useState<SpaceItemScope>('main')
	const [editingSpaceId, setEditingSpaceId] = useState<string | null>(null)
	const [resizing, setResizing] = useState(false)
	const dragRef = useRef<{ start: number; size: number } | null>(null)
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

	const isVertical = layout.dock === 'left' || layout.dock === 'right'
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

	const animateLayoutChange = (
		apply: () => void,
		{
			crossAxis = false,
			fadeContent = false,
		}: { crossAxis?: boolean; fadeContent?: boolean } = {}
	) => {
		const rootEl = rootRef.current
		const previousSidebarEl = sidebarRef.current
		const mainEl = mainRef.current
		const reducedMotion =
			typeof window !== 'undefined' &&
			window.matchMedia('(prefers-reduced-motion: reduce)').matches

		if (
			typeof window === 'undefined' ||
			reducedMotion ||
			!rootEl ||
			!previousSidebarEl ||
			!mainEl
		) {
			apply()
			return
		}

		transitionCleanupRef.current?.()
		transitionCleanupRef.current = null

		const oldSidebar = previousSidebarEl.getBoundingClientRect()
		const oldMain = mainEl.getBoundingClientRect()
		const oldRootHeight = rootEl.getBoundingClientRect().height

		flushSync(apply)

		const sidebarEl = sidebarRef.current
		const contentEl = sidebarContentRef.current
		if (!sidebarEl) return

		const newSidebar = sidebarEl.getBoundingClientRect()
		const newMain = mainEl.getBoundingClientRect()
		const newRootHeight = rootEl.getBoundingClientRect().height

		const baseRootStyle = rootEl.getAttribute('style')
		const baseSidebarStyle = sidebarEl.getAttribute('style')
		const baseMainStyle = mainEl.getAttribute('style')
		const baseContentStyle = contentEl?.getAttribute('style') ?? null

		const fixBox = (el: HTMLElement, rect: DOMRect, zIndex: number) => {
			el.style.position = 'fixed'
			el.style.left = `${rect.left}px`
			el.style.top = `${rect.top}px`
			el.style.width = `${rect.width}px`
			el.style.height = `${rect.height}px`
			el.style.margin = '0'
			el.style.zIndex = String(zIndex)
			el.style.pointerEvents = 'none'
		}

		fixBox(sidebarEl, oldSidebar, 50)
		sidebarEl.style.overflow = 'hidden'
		fixBox(mainEl, oldMain, 20)
		rootEl.style.minHeight = `${Math.max(oldRootHeight, newRootHeight)}px`

		const fade = Boolean(contentEl && (crossAxis || fadeContent))
		if (fade && contentEl) contentEl.style.opacity = '0'

		const duration = crossAxis ? 420 : 340
		const easing = 'cubic-bezier(0.22, 1, 0.36, 1)'
		const boxKeyframes = (from: DOMRect, to: DOMRect) => [
			{
				left: `${from.left}px`,
				top: `${from.top}px`,
				width: `${from.width}px`,
				height: `${from.height}px`,
			},
			{
				left: `${to.left}px`,
				top: `${to.top}px`,
				width: `${to.width}px`,
				height: `${to.height}px`,
			},
		]

		const animations = [
			sidebarEl.animate(boxKeyframes(oldSidebar, newSidebar), {
				duration,
				easing,
				fill: 'both',
			}),
			mainEl.animate(boxKeyframes(oldMain, newMain), {
				duration,
				easing,
				fill: 'both',
			}),
		]

		if (fade && contentEl) {
			animations.push(
				contentEl.animate([{ opacity: 0 }, { opacity: 1 }], {
					duration: 260,
					delay: 140,
					easing,
					fill: 'both',
				})
			)
		}

		let done = false
		const restore = () => {
			if (done) return
			done = true
			for (const animation of animations) animation.cancel()
			restoreStyle(rootEl, baseRootStyle)
			restoreStyle(sidebarEl, baseSidebarStyle)
			restoreStyle(mainEl, baseMainStyle)
			if (contentEl) restoreStyle(contentEl, baseContentStyle)
			if (transitionCleanupRef.current === restore)
				transitionCleanupRef.current = null
		}
		transitionCleanupRef.current = restore

		Promise.all(animations.map((animation) => animation.finished)).then(
			restore,
			restore
		)
	}

	const toggleCollapsed = () => {
		if (!isVertical) return
		animateLayoutChange(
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

		const fromVertical = layout.dock === 'left' || layout.dock === 'right'
		const toVertical = dock === 'left' || dock === 'right'

		animateLayoutChange(
			() => {
				const vertical = toVertical
				setLayout((current) => {
					const wasVertical =
						current.dock === 'left' || current.dock === 'right'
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

	const setActive = (id: string) => {
		setSpacesState((current) => ({ ...current, activeId: id }))
	}

	const editingSpace = editingSpaceId
		? (spacesState.spaces.find((space) => space.id === editingSpaceId) ??
			null)
		: null
	const sidebarSize = isVertical
		? collapsed
			? COLLAPSED_WIDTH
			: layout.size
		: layout.size

	const openCreateSpace = () => {
		setEditingSpaceId(null)
		setSpaceModalSection('main')
		setSpaceModalOpen(true)
	}

	const openEditSpace = (id = activeSpace.id) => {
		setEditingSpaceId(id)
		setSpaceModalSection('main')
		setSpaceModalOpen(true)
	}

	const openProfileSpace = (id = activeSpace.id) => {
		setEditingSpaceId(id)
		setSpaceModalSection('profile')
		setSpaceModalOpen(true)
	}

	useEffect(() => {
		if (!hydrated || !user || !user.onboarded) return
		if (!isMeRoute || pathname.startsWith('/me/onboarding')) return
		if (activeSpace.profileConfigured) return
		if (profilePromptSpaceRef.current === activeSpace.id) return
		profilePromptSpaceRef.current = activeSpace.id
		setEditingSpaceId(activeSpace.id)
		setSpaceModalSection('profile')
		setSpaceModalOpen(true)
	}, [
		hydrated,
		user,
		isMeRoute,
		pathname,
		activeSpace.id,
		activeSpace.profileConfigured,
	])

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

	const handleLogout = () => {
		logoutMutation.mutate()
	}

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
										onClick={toggleCollapsed}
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
						onActiveChange={setActive}
						onCreate={openCreateSpace}
						onDelete={deleteSpace}
						onEdit={openEditSpace}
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
					onActiveItemChange={setActiveItem}
					onEmptyAction={
						isMeRoute
							? () => openProfileSpace(activeSpace.id)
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
								loggingOut={logoutMutation.isPending}
								onLogout={handleLogout}
								side="top"
								tooltipPosition={tooltipPosition}
								user={user ?? null}
							/>
						) : (
							<div className="divide-border/60 divide-y overflow-hidden rounded-2xl border border-white/5 bg-white/2">
								{user ? (
									<div className="flex items-center gap-3 px-3 py-3">
										<div className="relative flex size-9 items-center justify-center overflow-hidden rounded-xl">
											<UserAvatar
												className="size-9 rounded-xl"
												height={36}
												id={user.id}
												username={user.username}
												width={36}
											/>
										</div>
										<div className="flex min-w-0 flex-1 flex-col">
											<span className="truncate text-xs font-semibold text-white">
												{user.name ?? user.username}
											</span>
											<span className="text-muted-foreground truncate font-mono text-[0.5625rem]">
												@{user.username}
											</span>
										</div>
										<button
											aria-label="Выйти"
											className="smooth text-muted-foreground hover:text-destructive cursor-pointer disabled:opacity-40"
											disabled={logoutMutation.isPending}
											onClick={handleLogout}
											type="button"
										>
											<Icon icon="lucide:log-out" />
										</button>
									</div>
								) : (
									<NextLink
										className="smooth text-muted-foreground hover:bg-accent hover:text-foreground flex items-center gap-3 px-3 py-3 text-xs font-semibold"
										href="/auth"
									>
										<Icon
											className="size-4"
											icon="lucide:log-in"
										/>
										Войти
									</NextLink>
								)}
							</div>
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
							loggingOut={logoutMutation.isPending}
							onLogout={handleLogout}
							side={isBottom ? 'top' : 'bottom'}
							user={user ?? null}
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

	return (
		<DashboardSettingsContext.Provider value={{ layout, setDock }}>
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
					onOpenChange={(open) => {
						setSpaceModalOpen(open)
						if (!open) setEditingSpaceId(null)
					}}
					onSave={saveSpace}
					open={spaceModalOpen}
					space={editingSpace}
					spaceItems={spaceItems}
				/>
				<ItemSearchModal showDefaultTrigger={false} />
			</div>
		</DashboardSettingsContext.Provider>
	)
}
