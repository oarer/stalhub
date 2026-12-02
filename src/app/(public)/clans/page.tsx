import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { clanQueries } from '@/entities/clan'
import { ClanCatalogView } from '@/features/clans'
import { getQueryClient } from '@/providers/QueryProvider'

export default async function ClansPage() {
	const queryClient = getQueryClient()

	await queryClient.fetchQuery(clanQueries.getPublicClans())

	return (
		<HydrationBoundary state={dehydrate(queryClient)}>
			<ClanCatalogView />
		</HydrationBoundary>
	)
}
