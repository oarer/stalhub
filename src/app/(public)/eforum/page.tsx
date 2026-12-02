import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { devTrackerQueries } from '@/entities/eforum'
import { EForumFeed } from '@/features/eforum'
import { getQueryClient } from '@/providers/QueryProvider'

export default async function DevTrackerPage() {
	const queryClient = getQueryClient()

	await Promise.allSettled([
		queryClient.fetchQuery(devTrackerQueries.feed({ limit: 20 })),
		queryClient.fetchQuery(devTrackerQueries.authors()),
	])

	return (
		<HydrationBoundary state={dehydrate(queryClient)}>
			<EForumFeed />
		</HydrationBoundary>
	)
}
