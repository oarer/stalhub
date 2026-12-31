import { Card } from '@/components/ui'
import { Skeleton } from '@/components/ui'

export default function LoadingOnboarding() {
	return (
		<div className="flex min-w-0 flex-col gap-7">
			<div className="flex flex-col items-center gap-2">
				<Skeleton className="h-9 w-64" />
				<Skeleton className="h-5 w-80" />
			</div>
			<Card.Root>
				<Card.Content className="flex flex-col gap-4">
					<div className="flex justify-center">
						<Skeleton className="size-24 rounded-full" />
					</div>
					<Skeleton className="h-10 w-full" />
					<Skeleton className="h-10 w-full" />
					<Skeleton className="h-11 w-full" />
				</Card.Content>
			</Card.Root>
		</div>
	)
}
