import { Skeleton } from '@/components/ui'

export default function LoadingMap() {
	return (
		<div className="flex min-w-0 flex-col gap-7">
			<div className="flex items-center justify-center gap-4">
				<Skeleton className="h-9 w-64" />
			</div>
			<Skeleton className="h-[70vh] w-full" />
			<div className="flex flex-wrap gap-3">
				<Skeleton className="h-10 w-40" />
				<Skeleton className="h-10 w-40" />
				<Skeleton className="h-10 w-40" />
			</div>
		</div>
	)
}
