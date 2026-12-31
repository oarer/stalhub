import { Card } from '@/components/ui'
import { PageTitleSkeleton } from '@/components/ui'
import { Skeleton } from '@/components/ui'

export default function LoadingBP() {
	return (
		<div className="flex min-w-0 flex-col gap-7">
			<PageTitleSkeleton center />
			<div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
				<Card.Root>
					<Card.Content className="flex flex-col gap-4">
						{Array.from({ length: 3 }).map((_, i) => (
							<div className="flex flex-col gap-2" key={i}>
								<Skeleton className="h-4 w-28" />
								<Skeleton className="h-10 w-full" />
							</div>
						))}
					</Card.Content>
				</Card.Root>
				<Card.Root>
					<Card.Content className="flex flex-col gap-3">
						<Skeleton className="h-6 w-40" />
						<Skeleton className="h-48 w-full" />
						<div className="flex justify-between">
							<Skeleton className="h-4 w-24" />
							<Skeleton className="h-4 w-24" />
						</div>
					</Card.Content>
				</Card.Root>
			</div>
		</div>
	)
}
