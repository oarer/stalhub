import { Skeleton } from '@/components/ui'

export default function UnoClanLoading() {
	return (
		<div className="flex min-w-0 flex-col gap-7">
			<Skeleton className="h-56 w-full" />
			<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
				<Skeleton className="h-20" />
				<Skeleton className="h-20" />
				<Skeleton className="h-20" />
				<Skeleton className="h-20" />
			</div>
			<div className="grid gap-4 lg:grid-cols-2">
				<Skeleton className="h-72" />
				<Skeleton className="h-72" />
			</div>
		</div>
	)
}
