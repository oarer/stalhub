import {
	ArticleCardsSkeleton,
	PageTitleSkeleton,
	PaginationSkeleton,
} from '@/components/ui'

export default function LoadingArticles() {
	return (
		<div className="flex min-w-0 flex-col gap-7">
			<PageTitleSkeleton />
			<ArticleCardsSkeleton count={4} />
			<PaginationSkeleton />
		</div>
	)
}
