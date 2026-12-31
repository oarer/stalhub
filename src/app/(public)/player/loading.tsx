import { PageTitleSkeleton } from '@/components/ui'
import { Skeleton } from '@/components/ui'

export default function LoadingPlayerSearch() {
	return (
		<div className="flex min-w-0 flex-col gap-7">
			<PageTitleSkeleton center />
			<div className="flex w-full flex-col gap-4">
				<div className="grid w-full grid-cols-[80px_1fr] gap-2">
					<Skeleton className="h-12 w-full" />
					<Skeleton className="h-12 w-full" />
				</div>
				<Skeleton className="h-12 w-full" />
			</div>
			<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
				{Array.from({ length: 4 }).map((_, i) => (
					<Skeleton className="h-20 w-full" key={i} />
				))}
			</div>
		</div>
	)
}
