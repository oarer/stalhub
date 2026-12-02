import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { unoQueries } from '@/entities/uno'
import { LEADERBOARD_LIMIT, UnoLeaderboardView } from '@/features/uno'
import { getQueryClient } from '@/providers/QueryProvider'

export default async function UnoPage({
	searchParams,
}: {
	searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
	const query = await searchParams
	const queryValue = (value: string | string[] | undefined) =>
		Array.isArray(value) ? value[0] : value
	const season = queryValue(query.season) || undefined
	const params = { season, limit: LEADERBOARD_LIMIT }

	const queryClient = getQueryClient()
	await queryClient.prefetchQuery(unoQueries.leaderboard(params))

	return (
		<HydrationBoundary state={dehydrate(queryClient)}>
			<UnoLeaderboardView season={season} />
		</HydrationBoundary>
	)
}
