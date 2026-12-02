import { queryOptions } from '@tanstack/react-query'
import { statusService } from '@/features/service-status/api/status.service'
import type { StatusResponse } from '@/features/service-status/model/status.type'

class StatusQueries {
	get() {
		return queryOptions<StatusResponse>({
			queryKey: ['status'],
			queryFn: () => statusService.get(),
			placeholderData: undefined,
			staleTime: 1000 * 60,
			refetchInterval: 1000 * 60,
		})
	}
}

export const statusQueries = new StatusQueries()
