import { queryOptions } from '@tanstack/react-query'

import { adminUnoService } from './uno.service'

class AdminUnoQueries {
	accounts(take = 50) {
		return queryOptions({
			queryKey: ['admin', 'uno', 'accounts', { take }],
			queryFn: () => adminUnoService.accounts(take),
			staleTime: 1000 * 15,
			refetchInterval: 1000 * 30,
		})
	}

	bans() {
		return queryOptions({
			queryKey: ['admin', 'uno', 'bans'],
			queryFn: () => adminUnoService.bans(),
			staleTime: 1000 * 15,
		})
	}

	maintenance() {
		return queryOptions({
			queryKey: ['admin', 'uno', 'maintenance'],
			queryFn: () => adminUnoService.maintenance(),
			staleTime: 1000 * 15,
		})
	}
}

export const adminUnoQueries = new AdminUnoQueries()
