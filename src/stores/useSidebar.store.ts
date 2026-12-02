import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { createDebouncedJSONStorage } from '@/shared/lib/persist-storage'

type SidebarState = {
	collapsed: boolean
	toggle: () => void
	setCollapsed: (value: boolean) => void
}

export const useSidebarStore = create<SidebarState>()(
	persist(
		(set) => ({
			collapsed: false,
			toggle: () => set((state) => ({ collapsed: !state.collapsed })),
			setCollapsed: (value) => set({ collapsed: value }),
		}),
		{
			name: 'stalhub:sidebar',
			version: 1,
			storage: createDebouncedJSONStorage(() => localStorage),
		}
	)
)
