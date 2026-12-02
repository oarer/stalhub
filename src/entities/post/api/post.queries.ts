import { queryOptions } from '@tanstack/react-query'
import type { Post } from '@/types/post.type'
import { postService } from './post.service'

export const postQueries = {
	get: (id: string) =>
		queryOptions<Post>({
			queryKey: ['post', id],
			queryFn: () => postService.get(id),
			staleTime: 1000 * 30,
		}),
}
