import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { itemsQueries } from '@/entities/items'
import { getQueryClient } from '@/providers/QueryProvider'
import { BuildsLiteView } from '@/features/calcs'

export default async function BuildsLitePage() {
	const queryClient = getQueryClient()

	await Promise.all([
		queryClient.fetchQuery(itemsQueries.get({ type: 'armor' })),
		queryClient.fetchQuery(itemsQueries.get({ type: 'containers' })),
	])

	return (
		<HydrationBoundary state={dehydrate(queryClient)}>
			<BuildsLiteView />
		</HydrationBoundary>
	)
}
