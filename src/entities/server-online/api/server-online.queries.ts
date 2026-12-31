import { queryOptions } from '@tanstack/react-query'
import type {
	EmissionInfo,
	NewYearLeaderboard,
	NewYearMetrics,
	ServerOnlineEntry,
	ServerOnlineHistoryPoint,
	ServerOnlinePeak,
	StormInfo,
} from '@/types/server-online.type'
import { serverOnlineService } from './server-online.service'

class ServerOnlineQueries {
	latest() {
		return queryOptions<ServerOnlineEntry[]>({
			queryKey: ['server-online'],
			queryFn: () => serverOnlineService.latest(),
			staleTime: 1000 * 60 * 5,
			refetchInterval: 1000 * 60 * 5,
		})
	}

	history(hours: number) {
		return queryOptions<ServerOnlineHistoryPoint[]>({
			queryKey: ['server-online', 'history', hours],
			queryFn: () => serverOnlineService.history(hours),
			staleTime: 1000 * 60 * 5,
			refetchInterval: 1000 * 60 * 5,
		})
	}

	peaks(days: number) {
		return queryOptions<ServerOnlinePeak[]>({
			queryKey: ['server-online', 'peaks', days],
			queryFn: () => serverOnlineService.peaks(days),
			staleTime: 1000 * 60 * 10,
		})
	}

	emissions() {
		return queryOptions<EmissionInfo[]>({
			queryKey: ['server-online', 'emissions'],
			queryFn: () => serverOnlineService.emissions(),
			staleTime: 1000 * 60,
			refetchInterval: 1000 * 60,
		})
	}

	storms() {
		return queryOptions<StormInfo[]>({
			queryKey: ['server-online', 'storms'],
			queryFn: () => serverOnlineService.storms(),
			staleTime: 1000 * 30,
			refetchInterval: 1000 * 60,
		})
	}

	newyear(
		region: string,
		limit: number,
		offset: number,
		search = ''
	) {
		return queryOptions<NewYearLeaderboard>({
			queryKey: [
				'server-online',
				'newyear',
				region,
				limit,
				offset,
				search,
			],
			queryFn: () =>
				serverOnlineService.newyear(region, limit, offset, search),
			staleTime: 1000 * 60 * 5,
			refetchInterval: 1000 * 60 * 5,
		})
	}

	newyearMetrics(region: string) {
		return queryOptions<NewYearMetrics>({
			queryKey: ['server-online', 'newyear', 'metrics', region],
			queryFn: () => serverOnlineService.newyearMetrics(region),
			staleTime: 1000 * 60,
			refetchInterval: 1000 * 60,
		})
	}
}

export const serverOnlineQueries = new ServerOnlineQueries()
