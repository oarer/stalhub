import { apiClient } from '@/app/api/interceptors/root.interceptor'
import type { SyncBuildLike } from '@/lib/buildSync'
import type { SavedBuild } from '@/stores/useBuild.store'

export type SyncBuild = SyncBuildLike

export const buildSyncService = {
	async list(): Promise<SyncBuild[]> {
		const { data } = await apiClient.get<{ builds?: SyncBuild[] }>(
			'/api/v1/build-sync'
		)
		return Array.isArray(data?.builds) ? data.builds : []
	},

	async put(build: SavedBuild, revision: number | null): Promise<SyncBuild> {
		const { data } = await apiClient.put<{ build: SyncBuild }>(
			`/api/v1/build-sync/${build.id}`,
			{ build, revision }
		)
		return data.build
	},

	async remove(id: string, revision: number): Promise<void> {
		await apiClient.delete(`/api/v1/build-sync/${id}`, {
			data: { revision },
		})
	},
}
