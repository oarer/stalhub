import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { playerQueries } from '@/entities/player'
import { PlayerSearchView } from '@/features/player-search'
import { getQueryClient } from '@/providers/QueryProvider'

export default async function PlayerSearchPage() {
	const queryClient = getQueryClient()

	await Promise.allSettled([
		queryClient.fetchQuery(playerQueries.getPopular()),
		queryClient.fetchQuery(playerQueries.getRecent()),
	])

	return (
		<HydrationBoundary state={dehydrate(queryClient)}>
			<PlayerSearchView />
		</HydrationBoundary>
	)
}
