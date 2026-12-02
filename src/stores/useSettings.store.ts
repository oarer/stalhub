import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { createDebouncedJSONStorage } from '@/shared/lib/persist-storage'

interface SettingsState {
	showUno: boolean
	setShowUno: (enabled: boolean) => void
}

export const useSettingsStore = create<SettingsState>()(
	persist(
		(set) => ({
			showUno: true,
			setShowUno: (enabled) => set({ showUno: enabled }),
		}),
		{
			name: 'app-settings',
			storage: createDebouncedJSONStorage(() => localStorage),
			partialize: (state) => ({ showUno: state.showUno }),
		}
	)
)
