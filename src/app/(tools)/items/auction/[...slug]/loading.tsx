'use client'

import { Card } from '@/components/ui'
import { Skeleton } from '@/components/ui'

export default function AuctionLoading() {
	return (
		<div className="flex min-w-0 flex-col gap-7">
			<Card.Root>
				<Card.Content className="flex items-center gap-4">
					<Skeleton className="size-20 shrink-0 rounded-2xl" />
					<div className="flex flex-col gap-2">
						<Skeleton className="h-4 w-24" />
						<Skeleton className="h-7 w-56" />
						<Skeleton className="h-4 w-32" />
					</div>
				</Card.Content>
			</Card.Root>

			<div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
				{Array.from({ length: 4 }, (_, index) => (
					<Skeleton className="h-20 rounded-xl" key={index} />
				))}
			</div>

			<Skeleton className="h-11 w-full rounded-lg" />

			<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
				{Array.from({ length: 6 }, (_, index) => (
					<Skeleton className="h-48 rounded-xl" key={index} />
				))}
			</div>
		</div>
	)
}
