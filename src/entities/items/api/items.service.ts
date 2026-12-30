import { GITHUB_RAW_BASE, withDbCacheBust } from '@/constants/github.const'
import { httpClient } from '@/shared/api/http'
import type { ItemsParams, ItemsResponse } from '@/types/build.type'

class ItemsService {
	async get({ type }: ItemsParams) {
		const { data } = await httpClient.get<ItemsResponse>(
			withDbCacheBust(`${GITHUB_RAW_BASE}/listing/${type}.json`)
		)
		return data
	}
}

export const itemsService = new ItemsService()
