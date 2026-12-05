import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { hideoutQueries } from '@/entities/calcs'
import { HideoutView } from '@/features/calcs'
import { getQueryClient } from '@/providers/QueryProvider'

export default async function HideoutPage() {
	const queryClient = getQueryClient()

	queryClient.fetchQuery(hideoutQueries.get())

	return (
		<HydrationBoundary state={dehydrate(queryClient)}>
			<HideoutView />
		</HydrationBoundary>
	)
}
