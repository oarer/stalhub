import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { unoQueries } from '@/entities/uno'
import { UnoSeasonsView } from '@/features/uno'
import { getQueryClient } from '@/providers/QueryProvider'

export default async function UnoSeasonsPage() {
	const queryClient = getQueryClient()
	await queryClient.prefetchQuery(unoQueries.seasons())

	return (
		<HydrationBoundary state={dehydrate(queryClient)}>
			<UnoSeasonsView />
		</HydrationBoundary>
	)
}
