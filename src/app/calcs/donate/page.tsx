import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { getQueryClient } from '@/providers/QueryProvider'
import { donateQueries } from '@/entities/donate'
import { DonateCalcView } from '@/features/calcs'

export default async function Page() {
	const queryClient = getQueryClient()
	await queryClient.fetchQuery(donateQueries.get()).catch(() => null)
	return (
		<HydrationBoundary state={dehydrate(queryClient)}>
			<DonateCalcView />
		</HydrationBoundary>
	)
}
