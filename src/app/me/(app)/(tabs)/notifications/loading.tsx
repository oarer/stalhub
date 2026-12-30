import { Card } from '@/components/app-ui/card'
import { Skeleton } from '@/components/ui'

export default function LoadingMeNotifications() {
	return (
		<div className="flex min-w-0 flex-col gap-7">
			<div className="flex flex-col gap-3">
				<Skeleton className="h-3 w-32" />
				<Skeleton className="h-8 w-48" />
			</div>
			<Card.Root className="overflow-hidden">
				{Array.from({ length: 6 }).map((_, i) => (
					<div
						className="flex items-center gap-3 border-b border-white/6 px-5 py-4 last:border-b-0 sm:px-7"
						key={i}
					>
						<Skeleton className="size-10 shrink-0 rounded-xl" />
						<div className="flex flex-1 flex-col gap-1.5">
							<Skeleton className="h-4 w-3/4" />
							<Skeleton className="h-3 w-1/4" />
						</div>
					</div>
				))}
			</Card.Root>
		</div>
	)
}
