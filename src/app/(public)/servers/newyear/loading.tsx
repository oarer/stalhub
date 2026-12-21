import { Card } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'

export default function LoadingNewYear() {
	return (
		<section className="mx-auto max-w-380 space-y-8 px-4 pt-32 pb-12 sm:px-6">
			<div className="flex items-center gap-3">
				<Skeleton className="size-8" />
				<Skeleton className="h-8 w-64" />
			</div>
			<Card.Root>
				<Card.Content className="flex flex-col gap-4">
					<div className="flex items-center justify-between">
						<Skeleton className="h-8 w-48" />
						<div className="flex gap-2">
							<Skeleton className="h-8 w-14" />
							<Skeleton className="h-8 w-14" />
						</div>
					</div>
					<Skeleton className="h-6 w-48" />
					<Skeleton className="h-96 w-full" />
				</Card.Content>
			</Card.Root>
		</section>
	)
}
