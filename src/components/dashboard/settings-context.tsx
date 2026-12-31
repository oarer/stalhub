'use client'

import { createContext, type ReactNode, useContext } from 'react'
import type { Dock, SidebarLayout } from './types'

interface DashboardSettingsContextValue {
	layout: SidebarLayout
	setDock: (dock: Dock) => void
}

const DashboardSettingsContext =
	createContext<DashboardSettingsContextValue | null>(null)

export function DashboardSettingsProvider({
	layout,
	setDock,
	children,
}: DashboardSettingsContextValue & { children: ReactNode }) {
	return (
		<DashboardSettingsContext.Provider value={{ layout, setDock }}>
			{children}
		</DashboardSettingsContext.Provider>
	)
}

export function useDashboardSettings() {
	const context = useContext(DashboardSettingsContext)
	if (!context)
		throw new Error(
			'useDashboardSettings must be used inside <DashboardLayout>'
		)
	return context
}
