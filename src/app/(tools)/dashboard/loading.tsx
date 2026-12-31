import { Skeleton } from '@/components/ui'

export default function LoadingDashboard() {
	return (
		<div className="flex h-dvh w-full min-w-0 flex-col">
			<div className="flex w-full flex-col items-center gap-4">
				<Skeleton className="h-9 w-64" />
				<Skeleton className="h-5 w-80" />
			</div>
			<div className="grid flex-1 grid-cols-1 gap-4 p-4 lg:grid-cols-3">
				<Skeleton className="h-64 w-full lg:h-full" />
				<Skeleton className="h-64 w-full lg:h-full" />
				<Skeleton className="h-64 w-full lg:h-full" />
			</div>
		</div>
	)
}
