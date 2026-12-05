import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { itemsQueries } from '@/entities/items'
import { TTKView } from '@/features/calcs'
import { getQueryClient } from '@/providers/QueryProvider'

export default async function TTKPage() {
	const queryClient = getQueryClient()

	await Promise.all([
		queryClient.fetchQuery(itemsQueries.get({ type: 'weapons' })),
		queryClient.fetchQuery(itemsQueries.get({ type: 'ammo' })),
		queryClient.fetchQuery(itemsQueries.get({ type: 'plates' })),
		queryClient.fetchQuery(itemsQueries.get({ type: 'armor' })),
		queryClient.fetchQuery(itemsQueries.get({ type: 'containers' })),
		queryClient.fetchQuery(itemsQueries.get({ type: 'artefact' })),
		queryClient.fetchQuery(itemsQueries.get({ type: 'consumables' })),
	])

	return (
		<HydrationBoundary state={dehydrate(queryClient)}>
			<TTKView />
		</HydrationBoundary>
	)
}
