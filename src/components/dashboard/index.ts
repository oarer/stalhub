export { DashboardLayout } from './dashboard-layout'
export {
	DEFAULT_SPACES_STATE,
	DOCK_OPTIONS,
	SPACES_STORAGE_KEY,
} from './config'
export {
	getActiveSpaceItemId,
	isHrefActive,
	useSpaceItems,
	useSpaceNavItems,
} from './navigation'
export { useDashboardSettings } from './settings-context'
export { SpaceModal } from './space-modal'
export { SpaceSwitcher } from './space-switcher'
export { sanitiseSpaces, useDashboardSpaces } from './storage'
export { useSpaceManager } from './use-space-manager'
export type {
	Dock,
	SidebarLayout,
	Space,
	SpaceItem,
	SpaceItemScope,
	SpacesState,
} from './types'
