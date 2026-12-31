import {
	FilterBarSkeleton,
	GridCardsSkeleton,
	PageTitleSkeleton,
	PaginationSkeleton,
} from '@/components/ui'

export default function LoadingBuilds() {
	return (
		<div className="flex min-w-0 flex-col gap-7">
			<PageTitleSkeleton subtitleClass="h-5 w-56" titleClass="h-9 w-48" />
			<FilterBarSkeleton />
			<GridCardsSkeleton
				cardClass="h-80 w-full"
				className="grid-cols-1 md:grid-cols-2"
				count={4}
			/>
			<PaginationSkeleton />
		</div>
	)
}
