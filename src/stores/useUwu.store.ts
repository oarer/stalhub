import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { createDebouncedJSONStorage } from '@/shared/lib/persist-storage'

interface UwuState {
	uwuMode: boolean
	setUwuMode: (enabled: boolean) => void
	toggleUwu: () => void
}

export const useUwuStore = create<UwuState>()(
	persist(
		(set) => ({
			uwuMode: false,
			setUwuMode: (enabled) => set({ uwuMode: enabled }),
			toggleUwu: () => set((state) => ({ uwuMode: !state.uwuMode })),
		}),
		{
			name: 'uwu-mode',
			storage: createDebouncedJSONStorage(() => localStorage),
		}
	)
)
