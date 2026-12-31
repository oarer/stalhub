import {
	FilterBarSkeleton,
	GridCardsSkeleton,
	PageTitleSkeleton,
	PaginationSkeleton,
} from '@/components/ui'

export default function LoadingArts() {
	return (
		<div className="flex min-w-0 flex-col gap-7">
			<PageTitleSkeleton subtitleClass="h-5 w-24" titleClass="h-9 w-40" />
			<FilterBarSkeleton />
			<GridCardsSkeleton cardClass="h-72 w-full" count={6} />
			<PaginationSkeleton />
		</div>
	)
}
