import { Card } from '@/components/ui'
import { PageTitleSkeleton } from '@/components/ui'
import { Skeleton } from '@/components/ui'
import { TierListEditSkeletonRows } from '@/features/tierlists'

export default function LoadingTierListEdit() {
	return (
		<div className="flex min-w-0 flex-col gap-7">
			<PageTitleSkeleton subtitleClass="h-5 w-72" titleClass="h-9 w-56" />
			<Card.Root>
				<Card.Content className="flex flex-col gap-4">
					<Skeleton className="h-10 w-full" />
					<Skeleton className="h-24 w-full" />
					<div className="flex gap-2">
						<Skeleton className="h-9 w-28" />
						<Skeleton className="h-9 w-28" />
					</div>
				</Card.Content>
			</Card.Root>
			<TierListEditSkeletonRows />
		</div>
	)
}
