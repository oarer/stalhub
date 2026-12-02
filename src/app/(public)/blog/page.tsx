import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { articleQueries } from '@/entities/article'
import BlogView from '@/features/blog'
import { getQueryClient } from '@/providers/QueryProvider'

export default async function BlogPage() {
	const queryClient = getQueryClient()

	await queryClient
		.fetchQuery(articleQueries.blogPosts({ take: 20, page: 1 }))
		.catch(() => null)

	return (
		<HydrationBoundary state={dehydrate(queryClient)}>
			<BlogView />
		</HydrationBoundary>
	)
}
