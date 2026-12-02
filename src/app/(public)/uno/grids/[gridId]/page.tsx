import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { unoQueries } from '@/entities/uno'
import { UnoGridDetailView } from '@/features/uno'
import { getQueryClient } from '@/providers/QueryProvider'

type PageProps = { params: Promise<{ gridId: string }> }

export default async function UnoGridDetailPage({ params }: PageProps) {
	const { gridId } = await params
	const queryClient = getQueryClient()
	await queryClient.prefetchQuery(unoQueries.grid(gridId))

	return (
		<HydrationBoundary state={dehydrate(queryClient)}>
			<UnoGridDetailView gridId={gridId} />
		</HydrationBoundary>
	)
}
