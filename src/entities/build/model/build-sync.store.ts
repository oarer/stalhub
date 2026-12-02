import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { SyncConflict, SyncPresence } from '../model/build-sync'
import { createDebouncedJSONStorage } from '@/shared/lib/persist-storage'

export type SyncAccount = {
	links: Record<string, SyncPresence>
	conflicts: Record<string, SyncConflict>
}

type BuildSyncStoreState = {
	accounts: Record<string, SyncAccount>
	updateAccount: (accountId: number, account: SyncAccount) => void
}

export const useBuildSyncStore = create<BuildSyncStoreState>()(
	persist(
		(set) => ({
			accounts: {},

			updateAccount: (accountId, account) =>
				set((state) => {
					const key = String(accountId)
					const current = state.accounts[key]
					if (
						current &&
						current.links === account.links &&
						current.conflicts === account.conflicts
					) {
						return state
					}
					return {
						accounts: {
							...state.accounts,
							[key]: account,
						},
					}
				}),
		}),
		{
			name: 'build-sync-storage',
			version: 1,
			storage: createDebouncedJSONStorage(() => localStorage),
		}
	)
)
