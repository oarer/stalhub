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
