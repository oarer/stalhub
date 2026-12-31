import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { serverOnlineQueries } from '@/entities/server-online'
import { NewYearLeaderboardView } from '@/features/server-online'
import { getQueryClient } from '@/providers/QueryProvider'

export default async function NewYearLeaderboardPage() {
	const queryClient = getQueryClient()

	await Promise.allSettled([
		queryClient.fetchQuery(serverOnlineQueries.newyear('ru', 100, 0)),
		queryClient.fetchQuery(serverOnlineQueries.newyearMetrics('ru')),
	])

	return (
		<HydrationBoundary state={dehydrate(queryClient)}>
			<NewYearLeaderboardView />
		</HydrationBoundary>
	)
}
