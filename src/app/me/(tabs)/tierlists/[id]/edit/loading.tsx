import { Card } from '@/components/app-ui/card'
import { Skeleton } from '@/components/ui'
import { TierListEditSkeletonRows } from '@/features/tierlists'

export default function LoadingTierListEditor() {
	return (
		<div className="flex flex-col gap-4">
			<Skeleton className="h-8 w-56" />
			<Card.Root>
				<Card.Content className="flex flex-col gap-4">
					<Skeleton className="h-10 w-full" />
					<Skeleton className="h-20 w-full" />
				</Card.Content>
			</Card.Root>
			<TierListEditSkeletonRows />
		</div>
	)
}
