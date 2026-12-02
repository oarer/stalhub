import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import type { AdminHotAuctionConnectionsParams } from '@/types/hot-auction-admin.type'
import { adminHotAuctionService } from './hot-auction.service'

const QUERY_KEY = ['admin', 'hot-auction']

class AdminHotAuctionQueries {
	stats() {
		return queryOptions({
			queryKey: [...QUERY_KEY, 'stats'],
			queryFn: () => adminHotAuctionService.stats(),
			staleTime: 1000 * 5,
			refetchInterval: 1000 * 10,
		})
	}

	connections(params: AdminHotAuctionConnectionsParams = {}) {
		return queryOptions({
			queryKey: [...QUERY_KEY, 'connections', params],
			queryFn: () => adminHotAuctionService.connections(params),
			placeholderData: keepPreviousData,
			staleTime: 1000 * 5,
			refetchInterval: 1000 * 10,
		})
	}

	config() {
		return queryOptions({
			queryKey: [...QUERY_KEY, 'config'],
			queryFn: () => adminHotAuctionService.config(),
			staleTime: 1000 * 30,
		})
	}
}

export const adminHotAuctionQueries = new AdminHotAuctionQueries()
export const adminHotAuctionQueryKey = QUERY_KEY
