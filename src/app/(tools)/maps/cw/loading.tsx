import { Skeleton } from '@/components/ui'

export default function LoadingCWMap() {
	return (
		<div className="flex min-w-0 flex-col gap-7">
			<div className="flex items-center justify-between">
				<Skeleton className="h-8 w-56" />
				<div className="flex gap-2">
					<Skeleton className="h-9 w-28" />
					<Skeleton className="h-9 w-28" />
				</div>
			</div>
			<Skeleton className="h-[75vh] w-full" />
		</div>
	)
}
