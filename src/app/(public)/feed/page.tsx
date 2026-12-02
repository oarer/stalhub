import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { feedQueries } from '@/entities/feed'
import { FeedView } from '@/features/feed'
import { getQueryClient } from '@/providers/QueryProvider'
import { FEED_CONTENT_TYPES } from '@/types/feed.type'

export default async function FeedPage() {
	const queryClient = getQueryClient()
	await Promise.all([
		queryClient.prefetchInfiniteQuery(
			feedQueries.list({
				types: [...FEED_CONTENT_TYPES],
				take: 20,
				sort: 'new',
			})
		),
		queryClient.prefetchQuery(feedQueries.categories()),
	])

	return (
		<HydrationBoundary state={dehydrate(queryClient)}>
			<FeedView />
		</HydrationBoundary>
	)
}
