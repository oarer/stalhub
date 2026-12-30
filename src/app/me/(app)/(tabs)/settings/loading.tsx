import { Card } from '@/components/app-ui/card'
import { Skeleton } from '@/components/ui'

export default function LoadingMeSettings() {
	return (
		<div className="flex min-w-0 flex-col gap-7">
			<div className="flex flex-col gap-3">
				<Skeleton className="h-3 w-32" />
				<Skeleton className="h-8 w-48" />
			</div>
			{Array.from({ length: 3 }).map((_, i) => (
				<div className="flex flex-col gap-3" key={i}>
					<Skeleton className="h-3 w-28" />
					<Card.Root>
						<Card.Content className="flex flex-col gap-4">
							<Skeleton className="h-6 w-40" />
							<div className="flex flex-col gap-2">
								<Skeleton className="h-4 w-28" />
								<Skeleton className="h-10 w-full" />
							</div>
							<div className="flex flex-col gap-2">
								<Skeleton className="h-4 w-32" />
								<Skeleton className="h-10 w-full" />
							</div>
						</Card.Content>
					</Card.Root>
				</div>
			))}
		</div>
	)
}
