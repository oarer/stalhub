'use client'

import { Card } from '@/components/ui'
import { Skeleton } from '@/components/ui'

export default function ComparisonLoading() {
	return (
		<div className="flex min-w-0 flex-col gap-7">
			<div className="space-y-3">
				<Skeleton className="h-6 w-24" />
				<Skeleton className="h-9 w-72 max-w-full" />
				<Skeleton className="h-4 w-full max-w-2xl" />
			</div>

			<Card.Root className="gap-4">
				<div className="flex flex-wrap gap-3">
					{['a', 'b', 'c', 'd'].map((slot) => (
						<Skeleton
							className="min-h-40 min-w-60 flex-1 basis-64"
							key={slot}
						/>
					))}
				</div>
				<Skeleton className="h-8 w-full" />
				<Skeleton className="h-4 w-72 max-w-full" />
			</Card.Root>

			<div className="space-y-3">
				<Skeleton className="h-6 w-40" />
				<div className="grid gap-4 md:grid-cols-2">
					<Skeleton className="h-56 w-full" />
					<Skeleton className="h-56 w-full" />
				</div>
			</div>
		</div>
	)
}
