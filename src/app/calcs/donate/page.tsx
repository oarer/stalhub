import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { donateQueries } from '@/entities/donate'
import { DonateCalcView } from '@/features/calcs'
import { getQueryClient } from '@/providers/QueryProvider'

export default async function Page() {
	const queryClient = getQueryClient()
	await queryClient.fetchQuery(donateQueries.get()).catch(() => null)
	return (
		<HydrationBoundary state={dehydrate(queryClient)}>
			<DonateCalcView />
		</HydrationBoundary>
	)
}
