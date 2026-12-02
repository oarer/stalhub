import { queryOptions } from '@tanstack/react-query'
import type { ArticleComment } from '@/entities/article'
import type { PaginatedResponse } from '../model/user.type'
import { userCommentService } from './comment.service'

class UserCommentQueries {
	list(userId: number, { take = 50, page = 1 } = {}) {
		return queryOptions<PaginatedResponse<ArticleComment>>({
			queryKey: ['user', userId, 'comments', { take, page }],
			queryFn: () => userCommentService.list(userId, { take, page }),
			staleTime: 1000 * 15,
		})
	}
}

export const userCommentQueries = new UserCommentQueries()
