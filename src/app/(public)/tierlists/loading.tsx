import {
	GridCardsSkeleton,
	PageTitleSkeleton,
	PaginationSkeleton,
} from '@/components/ui'
import { Skeleton } from '@/components/ui'

export default function LoadingTierLists() {
	return (
		<div className="flex min-w-0 flex-col gap-7">
			<div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
				<PageTitleSkeleton subtitleClass={null} titleClass="h-9 w-48" />
				<Skeleton className="h-10 w-32" />
			</div>
			<div className="flex flex-wrap gap-3">
				<Skeleton className="h-9 w-28" />
				<Skeleton className="h-9 w-28" />
				<Skeleton className="h-9 w-32" />
			</div>
			<GridCardsSkeleton cardClass="h-48 w-full" count={6} />
			<PaginationSkeleton />
		</div>
	)
}
