import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { notFound } from 'next/navigation'
import { articleQueries } from '@/entities/article'
import { BlogEditorView } from '@/features/admin-articles'
import { getQueryClient } from '@/providers/QueryProvider'

type PageProps = {
	params: Promise<{ id: string }>
}

export default async function AdminBlogEditPage({ params }: PageProps) {
	const { id } = await params
	const queryClient = getQueryClient()

	try {
		await queryClient.fetchQuery(articleQueries.get(id))
	} catch {
		notFound()
	}

	return (
		<HydrationBoundary state={dehydrate(queryClient)}>
			<BlogEditorView articleId={id} mode="edit" />
		</HydrationBoundary>
	)
}
