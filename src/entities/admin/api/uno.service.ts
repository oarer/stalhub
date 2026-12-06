import { apiClient } from '@/shared/api/client'
import type {
	AdminUnoBan,
	AdminUnoBanInput,
	AdminUnoBanList,
	AdminUnoMaintenance,
	AdminUnoMaintenanceInput,
	AdminUnoUserStats,
} from '@/types/admin.type'

class AdminUnoService {
	async accounts(take = 50): Promise<AdminUnoUserStats> {
		const { data } = await apiClient.get<AdminUnoUserStats>(
			'/api/v1/admin/uno/accounts',
			{ params: { take } }
		)
		return data
	}

	async bans(): Promise<AdminUnoBanList> {
		const { data } = await apiClient.get<AdminUnoBanList>(
			'/api/v1/admin/uno/bans'
		)
		return data
	}

	async ban({ user_id, reason }: AdminUnoBanInput): Promise<AdminUnoBan> {
		const { data } = await apiClient.post<AdminUnoBan>(
			'/api/v1/admin/uno/bans',
			{ user_id, reason }
		)
		return data
	}

	async unban(user_id: number): Promise<{ ok: boolean }> {
		const { data } = await apiClient.delete<{ ok: boolean }>(
			`/api/v1/admin/uno/bans/${user_id}`
		)
		return data
	}

	async maintenance(): Promise<AdminUnoMaintenance> {
		const { data } = await apiClient.get<AdminUnoMaintenance>(
			'/api/v1/admin/uno/maintenance'
		)
		return data
	}

	async setMaintenance(
		input: AdminUnoMaintenanceInput
	): Promise<AdminUnoMaintenance> {
		const { data } = await apiClient.put<AdminUnoMaintenance>(
			'/api/v1/admin/uno/maintenance',
			input
		)
		return data
	}
}

export const adminUnoService = new AdminUnoService()
