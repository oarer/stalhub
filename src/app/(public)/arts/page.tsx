import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { artQueries } from '@/entities/art'
import { ArtsView } from '@/features/arts'
import { getQueryClient } from '@/providers/QueryProvider'

export default async function ArtsPage() {
	const queryClient = getQueryClient()

	await queryClient.fetchQuery(
		artQueries.publicList({ take: 24, page: 1, sort: 'newest' })
	)

	return (
		<HydrationBoundary state={dehydrate(queryClient)}>
			<ArtsView />
		</HydrationBoundary>
	)
}
