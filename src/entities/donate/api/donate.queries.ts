import { queryOptions } from '@tanstack/react-query'
import type { Message } from '@/entities/items'
import { apiClient } from '@/shared/api/client'

export type DonateItem = {
	key: string
	id: string
	amount: number
	stalcoins: number
	name: Message
	icon: string | null
	has_market: boolean
	price: number
	price_per_coin: number
}

export type DonateResponse = {
	computed_at: string
	total: number
	items: DonateItem[]
	missing: string[]
}

class DonateQueries {
	get() {
		return queryOptions<DonateResponse>({
			queryKey: ['donate-calculator'],
			queryFn: async () => {
				const { data } = await apiClient.get<DonateResponse>(
					'/api/v1/donate-calculator'
				)
				return data
			},
			staleTime: 1000 * 60 * 10,
		})
	}
}

export const donateQueries = new DonateQueries()
