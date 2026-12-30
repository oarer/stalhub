import { Card } from '@/components/ui'
import { PageTitleSkeleton } from '@/components/ui'
import { Skeleton } from '@/components/ui'

export default function LoadingOperations() {
	return (
		<div className="flex min-w-0 flex-col gap-7">
			<PageTitleSkeleton center />
			<div className="flex flex-col gap-3">
				{Array.from({ length: 5 }).map((_, i) => (
					<Card.Root key={i}>
						<Card.Content className="flex items-center gap-4">
							<Skeleton className="size-12 shrink-0" />
							<div className="flex flex-1 flex-col gap-2">
								<Skeleton className="h-5 w-1/2" />
								<Skeleton className="h-4 w-3/4" />
							</div>
							<Skeleton className="h-8 w-24 shrink-0" />
						</Card.Content>
					</Card.Root>
				))}
			</div>
		</div>
	)
}
