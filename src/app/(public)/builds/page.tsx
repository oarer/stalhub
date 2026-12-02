import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { buildApiQueries } from '@/entities/build-api'
import { itemsQueries } from '@/entities/items'
import { BuildsPublicView } from '@/features/builds'
import { getQueryClient } from '@/providers/QueryProvider'

export default async function BuildsPage() {
	const queryClient = getQueryClient()

	await Promise.all([
		queryClient.fetchQuery(buildApiQueries.list({ take: 20, page: 1 })),
		queryClient.fetchQuery(itemsQueries.get({ type: 'artefact' })),
		queryClient.fetchQuery(itemsQueries.get({ type: 'armor' })),
		queryClient.fetchQuery(itemsQueries.get({ type: 'containers' })),
	])

	return (
		<HydrationBoundary state={dehydrate(queryClient)}>
			<BuildsPublicView />
		</HydrationBoundary>
	)
}
