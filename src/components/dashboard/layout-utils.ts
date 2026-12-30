import {
	DEFAULT_LAYOUT,
	MAX_HEIGHT,
	MAX_WIDTH,
	MIN_HEIGHT,
	MIN_WIDTH,
} from './config'
import type { Dock, SidebarLayout } from './types'

export function isVerticalDock(dock: Dock) {
	return dock === 'left' || dock === 'right'
}

function isDock(value: unknown): value is Dock {
	return (
		value === 'left' ||
		value === 'right' ||
		value === 'top' ||
		value === 'bottom'
	)
}

export function clamp(value: number, min: number, max: number) {
	return Math.min(Math.max(value, min), max)
}

export function sanitiseLayout(value: unknown): SidebarLayout {
	if (!value || typeof value !== 'object') return DEFAULT_LAYOUT
	const parsed = value as Partial<SidebarLayout>
	const dock = isDock(parsed.dock) ? parsed.dock : DEFAULT_LAYOUT.dock
	const isVertical = isVerticalDock(dock)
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
