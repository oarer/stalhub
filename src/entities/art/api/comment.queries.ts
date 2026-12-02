import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import type { PaginatedResponse } from '@/entities/user'
import type { ArtComment } from '../model/art.type'
import { artCommentService } from './comment.service'

class ArtCommentQueries {
	list(artId: string, { take = 50, page = 1 } = {}) {
		return queryOptions<PaginatedResponse<ArtComment>>({
			queryKey: ['art', artId, 'comments', { take, page }],
			queryFn: () => artCommentService.list(artId, { take, page }),
			placeholderData: keepPreviousData,
			staleTime: 1000 * 15,
		})
	}
}

export const artCommentQueries = new ArtCommentQueries()
