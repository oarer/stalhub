import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { unoQueries } from '@/entities/uno'
import { UnoCalendarView } from '@/features/uno'
import { getQueryClient } from '@/providers/QueryProvider'
import type { UnoDateRangeParams } from '@/types/uno/uno.type'

type SearchParams = Promise<Record<string, string | string[] | undefined>>

const queryValue = (value: string | string[] | undefined) =>
	Array.isArray(value) ? (value[0] ?? '') : (value ?? '')

const parseParams = (
	query: Record<string, string | string[] | undefined>
): UnoDateRangeParams => {
	const mode = queryValue(query.mode)
	return {
		from: queryValue(query.from) || undefined,
		to: queryValue(query.to) || undefined,
		date: queryValue(query.date) || undefined,
		mode:
			mode === 'brawl' || mode === 'tournament' || mode === 'base_capture'
				? mode
				: undefined,
		season: queryValue(query.season) || undefined,
		timezone: queryValue(query.timezone) || undefined,
	}
}

export default async function UnoCalendarPage({
	searchParams,
}: {
	searchParams: SearchParams
}) {
	const params = parseParams(await searchParams)
	const queryClient = getQueryClient()
	await queryClient.prefetchQuery(unoQueries.calendar(params))
	return (
		<HydrationBoundary state={dehydrate(queryClient)}>
			<UnoCalendarView params={params} />
		</HydrationBoundary>
	)
}
