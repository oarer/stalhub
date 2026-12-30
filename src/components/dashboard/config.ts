import type { Dock, SidebarLayout, SpacesState } from './types'

export const LAYOUT_STORAGE_KEY = 'sidebar-layout'
export const SPACES_STORAGE_KEY = 'spaces'

export const DEFAULT_LAYOUT: SidebarLayout = {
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

export const MIN_WIDTH = 240
export const MAX_WIDTH = 460
export const MIN_HEIGHT = 56
export const MAX_HEIGHT = 110
export const DEFAULT_HORIZONTAL_SIZE = 64
export const COLLAPSED_WIDTH = 80

export const VERTICAL_INDICATOR_ID = 'dashboard-active-page-vertical'
export const HORIZONTAL_INDICATOR_ID = 'dashboard-active-page-horizontal'
export const INDICATOR_TRANSITION = {
	type: 'spring' as const,
	stiffness: 420,
	damping: 34,
	mass: 0.7,
}
