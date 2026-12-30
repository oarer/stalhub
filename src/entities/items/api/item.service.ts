import { type AxiosError } from 'axios'
import { GITHUB_RAW_BASE, withDbCacheBust } from '@/constants/github.const'
import type { Item } from '@/entities/items'
import { apiClient } from '@/shared/api/client'
import { httpClient } from '@/shared/api/http'
import type { WeaponAttachmentsResponse } from '@/types/attachments.type'
import type { BarterResponse } from '@/types/barter.type'

class ItemService {
	async getByGithubUrl(githubUrl: string) {
		const { data } = await httpClient.get<Item>(
			withDbCacheBust(`${GITHUB_RAW_BASE}/items/${githubUrl}`)
		)
		return data
	}

	async getBarter(id: string) {
		try {
			const { data } = await apiClient.get<BarterResponse>(
				`/api/v1/barter/${id}`
			)
			return data
		} catch (e) {
			const err = e as AxiosError

			if (err.response?.status === 404) {
				return null
			}

			throw e
		}
	}

	async listBarter(): Promise<{
		total: number
		items: {
			item_id: string
			settlement_required_level: number
			lines: import('@/entities/items').Message
			category: string
			color: string
		}[]
	}> {
		const { data } = await apiClient.get('/api/v1/barter')
		return data
	}

	async getAttachments(id: string) {
		try {
			const { data } = await apiClient.get<WeaponAttachmentsResponse>(
				`/api/v1/attachments/${id}`
			)
			return data
		} catch (e) {
			const err = e as AxiosError

			if (err.response?.status === 404) {
				return null
			}

			throw e
		}
	}
}

export const itemService = new ItemService()
