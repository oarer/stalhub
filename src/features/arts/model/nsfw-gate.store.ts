import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { createDebouncedJSONStorage } from '@/shared/lib/persist-storage'

interface NsfwGateState {
	ageConfirmed: boolean
	confirmAge: () => void
}

export const useNsfwGateStore = create<NsfwGateState>()(
	persist(
		(set) => ({
			ageConfirmed: false,
			confirmAge: () => set({ ageConfirmed: true }),
		}),
		{
			name: 'nsfw-age-gate',
			storage: createDebouncedJSONStorage(() => localStorage),
			partialize: (state) => ({ ageConfirmed: state.ageConfirmed }),
		}
	)
)
