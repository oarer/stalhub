import { Card } from '@/components/ui'
import { Skeleton } from '@/components/ui'

export default function LoadingArsenal() {
	return (
		<div className="flex min-w-0 flex-col gap-7">
			<div className="space-y-2">
				<Skeleton className="h-9 w-40" />
				<Skeleton className="h-5 w-32" />
			</div>

			<Card.Root>
				<div className="space-y-3 p-4">
					{[...Array(10)].map((_, i) => (
						<div className="flex gap-4" key={i}>
							<Skeleton className="h-5 w-32" />
							<Skeleton className="h-5 w-16" />
							<Skeleton className="h-5 w-20" />
							<Skeleton className="h-5 w-16" />
							<Skeleton className="h-5 w-24" />
						</div>
					))}
				</div>
			</Card.Root>
		</div>
	)
}
