import { Skeleton } from '@/components/ui'

export default function UnoLoading() {
	return (
		<div className="flex min-w-0 flex-col gap-7">
			<Skeleton className="h-56 w-full" />
			<div className="grid gap-3 sm:grid-cols-3">
				<Skeleton className="h-20" />
				<Skeleton className="h-20" />
				<Skeleton className="h-20" />
			</div>
			<Skeleton className="h-20 w-full" />
			<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
				<Skeleton className="h-32" />
				<Skeleton className="h-32" />
				<Skeleton className="h-32" />
			</div>
		</div>
	)
}
