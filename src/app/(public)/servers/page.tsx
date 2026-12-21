import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { serverOnlineQueries } from '@/entities/server-online'
import { ServerStatusView } from '@/features/server-online'
import { getQueryClient } from '@/providers/QueryProvider'

export default async function ServerStatusPage() {
	const queryClient = getQueryClient()

	await Promise.allSettled([
		queryClient.fetchQuery(serverOnlineQueries.latest()),
		queryClient.fetchQuery(serverOnlineQueries.history(24)),
		queryClient.fetchQuery(serverOnlineQueries.peaks(30)),
		queryClient.fetchQuery(serverOnlineQueries.emissions()),
		queryClient.fetchQuery(serverOnlineQueries.storms()),
		queryClient.fetchQuery(serverOnlineQueries.newyear('ru', 100, 0)),
	])

	return (
		<HydrationBoundary state={dehydrate(queryClient)}>
			<ServerStatusView />
		</HydrationBoundary>
	)
}
