import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { tierListQueries } from '@/entities/tier-list'
import { TierListsView } from '@/features/tierlists'
import { getQueryClient } from '@/providers/QueryProvider'

export default async function TierListsPage() {
	const queryClient = getQueryClient()

	await queryClient.fetchQuery(tierListQueries.list({ take: 24, page: 1 }))

	return (
		<HydrationBoundary state={dehydrate(queryClient)}>
			<TierListsView />
		</HydrationBoundary>
	)
}
