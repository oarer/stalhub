import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { balanceDiffQueries } from '@/entities/balance'
import { BalanceView } from '@/features/balance'
import { getQueryClient } from '@/providers/QueryProvider'

export default async function BalancePage() {
	const queryClient = getQueryClient()

	await queryClient.fetchQuery(balanceDiffQueries.latest())

	return (
		<HydrationBoundary state={dehydrate(queryClient)}>
			<BalanceView />
		</HydrationBoundary>
	)
}
