import { Card } from '@/components/ui'
import { PageTitleSkeleton } from '@/components/ui'
import { Skeleton } from '@/components/ui'

export default function LoadingModules() {
	return (
		<div className="flex min-w-0 flex-col gap-7">
			<PageTitleSkeleton center />
			<Card.Root>
				<Card.Content className="flex flex-col gap-4">
					<Skeleton className="h-10 w-full max-w-md" />
					<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
						{Array.from({ length: 6 }).map((_, i) => (
							<Skeleton className="h-32 w-full" key={i} />
						))}
					</div>
				</Card.Content>
			</Card.Root>
		</div>
	)
}
