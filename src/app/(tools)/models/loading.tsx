import { GridCardsSkeleton, PageTitleSkeleton } from '@/components/ui'
import { Skeleton } from '@/components/ui'

export default function LoadingModels() {
	return (
		<div className="flex min-w-0 flex-col gap-7">
			<PageTitleSkeleton titleClass="h-9 w-56" />
			<Skeleton className="h-10 w-full max-w-md" />
			<GridCardsSkeleton cardClass="h-64 w-full" count={6} />
		</div>
	)
}
