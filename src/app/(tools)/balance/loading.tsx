import { Card } from '@/components/ui'
import { PageTitleSkeleton } from '@/components/ui'
import { Skeleton } from '@/components/ui'

export default function LoadingBalance() {
	return (
		<div className="flex min-w-0 flex-col gap-7">
			<PageTitleSkeleton />
			<Skeleton className="h-10 w-full max-w-md" />
			<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
				{Array.from({ length: 4 }).map((_, i) => (
					<Card.Root key={i}>
						<Card.Content className="flex flex-col gap-3">
							<div className="flex items-center justify-between">
								<Skeleton className="h-6 w-40" />
								<Skeleton className="h-5 w-12" />
							</div>
							<Skeleton className="h-32 w-full" />
						</Card.Content>
					</Card.Root>
				))}
			</div>
		</div>
	)
}
