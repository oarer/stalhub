import { queryOptions } from '@tanstack/react-query'
import type { PaginatedResponse } from '@/entities/user'
import type { ArticleComment } from '../model/article.type'
import { articleCommentService } from './comment.service'

class ArticleCommentQueries {
	list(articleId: string, { take = 50, page = 1 } = {}) {
		return queryOptions<PaginatedResponse<ArticleComment>>({
			queryKey: ['article', articleId, 'comments', { take, page }],
			queryFn: () =>
				articleCommentService.list(articleId, { take, page }),
			staleTime: 1000 * 15,
		})
	}
}

export const articleCommentQueries = new ArticleCommentQueries()
