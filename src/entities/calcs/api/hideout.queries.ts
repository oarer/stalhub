import { queryOptions } from '@tanstack/react-query'
import type { Hideout } from '@/types/hideout.type'
import { hideoutService } from './hideout.service'

class HideoutQueries {
	get() {
		return queryOptions<Hideout>({
			queryKey: ['hideout'],
			queryFn: () => hideoutService.get(),
			staleTime: 1000 * 60 * 10,
		})
	}
}

export const hideoutQueries = new HideoutQueries()
