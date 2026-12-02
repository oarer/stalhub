import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { unoQueries } from '@/entities/uno'
import { UnoSeasonTiersView } from '@/features/uno'
import { getQueryClient } from '@/providers/QueryProvider'

type SearchParams = Promise<Record<string, string | string[] | undefined>>

const queryValue = (value: string | string[] | undefined) =>
	Array.isArray(value) ? (value[0] ?? '') : (value ?? '')

export default async function UnoSeasonTiersPage({
	searchParams,
}: {
	searchParams: SearchParams
}) {
	const query = await searchParams
	const season = queryValue(query.season) || undefined
	const queryClient = getQueryClient()
	if (season) {
		await queryClient.prefetchQuery(unoQueries.seasonTiers(season))
	}
	return (
		<HydrationBoundary state={dehydrate(queryClient)}>
			<UnoSeasonTiersView season={season} />
		</HydrationBoundary>
	)
}
