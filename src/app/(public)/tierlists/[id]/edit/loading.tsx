import { Card } from '@/components/app-ui/card'
import { PageTitleSkeleton } from '@/components/ui'
import { Skeleton } from '@/components/ui'
import { TierListEditSkeletonRows } from '@/features/tierlists'

export default function LoadingTierListEdit() {
	return (
		<section className="mx-auto flex max-w-380 flex-col gap-8 px-4 pt-32 pb-12 md:px-8 xl:pt-36">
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
		</section>
	)
}
