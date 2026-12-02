import { ArticleEditorView } from '@/features/article-editor'

export default async function Page({
	params,
}: {
	params: Promise<{ id: string }>
}) {
	const { id } = await params

	return <ArticleEditorView articleId={id} />
}
