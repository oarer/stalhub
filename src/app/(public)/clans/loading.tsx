import { GridCardsSkeleton, PageTitleSkeleton } from '@/components/ui'
import { Skeleton } from '@/components/ui'

export default function LoadingClans() {
	return (
		<div className="flex min-w-0 flex-col gap-7">
			<PageTitleSkeleton subtitleClass={null} titleClass="h-8 w-48" />
			<div className="flex flex-wrap items-center gap-3">
				<Skeleton className="h-10 w-full max-w-68" />
				<Skeleton className="h-5 w-40" />
			</div>
			<GridCardsSkeleton cardClass="h-40 w-full" count={6} />
		</div>
	)
}
