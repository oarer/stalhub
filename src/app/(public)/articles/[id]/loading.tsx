import { Card } from '@/components/ui'
import { Skeleton } from '@/components/ui'

export default function LoadingArticleDetail() {
	return (
		<div className="flex min-w-0 flex-col gap-7">
			<Skeleton className="h-5 w-24" />
			<div className="flex flex-col gap-3">
				<Skeleton className="h-10 w-3/4" />
				<div className="flex items-center gap-3">
					<Skeleton className="size-10 rounded-full" />
					<Skeleton className="h-4 w-32" />
					<Skeleton className="h-4 w-24" />
				</div>
			</div>
			<Skeleton className="aspect-video w-full" />
			<Card.Root>
				<Card.Content className="flex flex-col gap-3">
					<Skeleton className="h-4 w-full" />
					<Skeleton className="h-4 w-full" />
					<Skeleton className="h-4 w-5/6" />
					<Skeleton className="h-4 w-full" />
					<Skeleton className="h-4 w-2/3" />
				</Card.Content>
			</Card.Root>
			<Card.Root>
				<Card.Content className="flex flex-col gap-3">
					<Skeleton className="h-6 w-40" />
					<Skeleton className="h-16 w-full" />
					<Skeleton className="h-16 w-full" />
				</Card.Content>
			</Card.Root>
		</div>
	)
}
