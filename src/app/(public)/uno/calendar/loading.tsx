import { Skeleton } from '@/components/ui'

export default function UnoCalendarLoading() {
	return (
		<div className="flex min-w-0 flex-col gap-7">
			<Skeleton className="h-32 w-full max-w-3xl" />
			<Skeleton className="h-28 w-full" />
			<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
				<Skeleton className="h-40" />
				<Skeleton className="h-40" />
				<Skeleton className="h-40" />
			</div>
		</div>
	)
}
