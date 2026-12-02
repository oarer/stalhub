import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { articleQueries } from '@/entities/article'
import { ArticlesView } from '@/features/articles'
import { getQueryClient } from '@/providers/QueryProvider'

export default async function ArticlesPage() {
	const queryClient = getQueryClient()

	await queryClient.fetchQuery(
		articleQueries.publicList({ take: 20, page: 1 })
	)

	return (
		<HydrationBoundary state={dehydrate(queryClient)}>
			<ArticlesView />
		</HydrationBoundary>
	)
}
