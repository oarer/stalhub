import { Card } from '@/components/app-ui/card'
import { Skeleton } from '@/components/ui'

export default function LoadingMeTabs() {
	return (
		<div className="flex min-w-0 flex-col gap-7">
			<div className="flex items-end justify-between gap-4">
				<div className="flex flex-col gap-3">
					<Skeleton className="h-3 w-32" />
					<Skeleton className="h-8 w-48" />
				</div>
				<Skeleton className="h-8 w-32" />
			</div>
			<div className="flex gap-2">
				<Skeleton className="h-9 w-24 rounded-xl" />
				<Skeleton className="h-9 w-24 rounded-xl" />
				<Skeleton className="h-9 w-24 rounded-xl" />
			</div>
			<Card.Root className="p-5 sm:p-7">
				<div className="grid grid-cols-1 gap-3 md:grid-cols-2">
					{Array.from({ length: 4 }).map((_, i) => (
						<Skeleton className="h-40 w-full rounded-2xl" key={i} />
					))}
				</div>
			</Card.Root>
		</div>
	)
}
