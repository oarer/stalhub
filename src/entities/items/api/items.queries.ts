import { queryOptions } from '@tanstack/react-query'
import type { ItemsParams, ItemsResponse } from '@/types/build.type'
import type { Item } from '../model/item.type'
import { itemsService } from './items.service'

class ItemsQueries {
	get({ type }: ItemsParams) {
		return queryOptions<ItemsResponse, Error, Item[]>({
			queryKey: ['build', type],
			queryFn: () => itemsService.get({ type }),
			select: (data) => Object.values(data),
			placeholderData: undefined,
			staleTime: 1000 * 60 * 120,
		})
	}
}

export const itemsQueries = new ItemsQueries()
