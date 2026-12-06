import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import type {
	UnoDateRangeParams,
	UnoLeaderboardParams,
	UnoVsParams,
} from '@/types/uno/uno.type'
import { unoService } from './uno.service'

function unoRetry(failureCount: number, error: unknown): boolean {
	if (isAxiosError(error)) {
		const status = error.response?.status
		if (status === 401 || status === 403 || status === 503) return false
	}
	return failureCount < 2
}

class UnoQueries {
	leaderboard(params: UnoLeaderboardParams = {}) {
		return queryOptions({
			queryKey: ['uno', 'leaderboard', params],
			queryFn: () => unoService.getLeaderboard(params),
			staleTime: 1000 * 60,
			placeholderData: keepPreviousData,
			retry: unoRetry,
		})
	}

	clans() {
		return queryOptions({
			queryKey: ['uno', 'clans'],
			queryFn: () => unoService.getClans(),
			staleTime: 1000 * 60,
			retry: unoRetry,
		})
	}

	clan(clanId: string) {
		return queryOptions({
			queryKey: ['uno', 'clan', clanId],
			queryFn: () => unoService.getClan(clanId),
			staleTime: 1000 * 60,
			retry: unoRetry,
		})
	}

	analytics(clanId: string, params: UnoDateRangeParams = {}) {
		return queryOptions({
			queryKey: ['uno', 'analytics', clanId, params],
			queryFn: () => unoService.getAnalytics(clanId, params),
			staleTime: 1000 * 60,
			retry: unoRetry,
		})
	}

	vs(params: UnoVsParams) {
		return queryOptions({
			queryKey: ['uno', 'vs', params],
			queryFn: () => unoService.getVs(params),
			staleTime: 1000 * 60,
			retry: unoRetry,
		})
	}

	ratingHistory(clanId: string) {
		return queryOptions({
			queryKey: ['uno', 'rating-history', clanId],
			queryFn: () => unoService.getRatingHistory(clanId),
			staleTime: 1000 * 60,
			retry: unoRetry,
		})
	}

	history(clanId: string, params: UnoDateRangeParams = {}) {
		return queryOptions({
			queryKey: ['uno', 'history', clanId, params],
			queryFn: () => unoService.getHistory(clanId, params),
			staleTime: 1000 * 60,
			retry: unoRetry,
		})
	}

	calendar(params: UnoDateRangeParams = {}) {
		return queryOptions({
			queryKey: ['uno', 'calendar', params],
			queryFn: () => unoService.getCalendar(params),
			staleTime: 1000 * 60,
			retry: unoRetry,
		})
	}

	grids(params: UnoDateRangeParams = {}) {
		return queryOptions({
			queryKey: ['uno', 'grids', params],
			queryFn: () => unoService.getGrids(params),
			staleTime: 1000 * 60,
			retry: unoRetry,
		})
	}

	grid(gridId: string, params: { q?: string; rank?: string } = {}) {
		return queryOptions({
			queryKey: ['uno', 'grid', gridId, params],
			queryFn: () => unoService.getGrid(gridId, params),
			staleTime: 1000 * 60,
			retry: unoRetry,
		})
	}

	seasons() {
		return queryOptions({
			queryKey: ['uno', 'seasons'],
			queryFn: () => unoService.getSeasons(),
			staleTime: 1000 * 60 * 5,
			retry: unoRetry,
		})
	}

	seasonTiers(season: string) {
		return queryOptions({
			queryKey: ['uno', 'season-tiers', season],
			queryFn: () => unoService.getSeasonTiers(season),
			staleTime: 1000 * 60 * 5,
			retry: unoRetry,
		})
	}
}

export const unoQueries = new UnoQueries()
