import { Skeleton } from '@/components/ui'

export default function UnoCompareLoading() {
	return (
		<div className="flex min-w-0 flex-col gap-7">
			<Skeleton className="h-32 w-full max-w-3xl" />
			<Skeleton className="h-40 w-full" />
			<div className="grid gap-4 md:grid-cols-2">
				<Skeleton className="h-28" />
				<Skeleton className="h-28" />
			</div>
		</div>
	)
}
