import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { itemsQueries } from '@/entities/items'
import { getQueryClient } from '@/providers/QueryProvider'
import { BuildsView } from '@/features/calcs'

export default async function BuildsPage() {
	const queryClient = getQueryClient()

	await queryClient.fetchQuery(itemsQueries.get({ type: 'armor' }))
	await queryClient.fetchQuery(itemsQueries.get({ type: 'containers' }))

	return (
		<HydrationBoundary state={dehydrate(queryClient)}>
			<BuildsView />
		</HydrationBoundary>
	)
}
