import { Card } from '@/components/app-ui/card'
import { Skeleton } from '@/components/ui'

export default function LoadingMe() {
	return (
		<div className="flex min-w-0 flex-col gap-7">
			<div className="flex flex-col gap-3">
				<Skeleton className="h-3 w-32" />
				<Skeleton className="h-8 w-48" />
			</div>
			<div className="flex flex-col gap-3">
				<Skeleton className="h-4 w-32" />
				<Card.Root className="p-5 sm:p-7">
					<div className="grid grid-cols-1 gap-3 md:grid-cols-2">
						<Skeleton className="h-48 w-full rounded-2xl" />
						<Skeleton className="h-48 w-full rounded-2xl" />
					</div>
				</Card.Root>
			</div>
			<div className="flex flex-col gap-3">
				<Skeleton className="h-4 w-40" />
				<Card.Root className="p-5 sm:p-7">
					<div className="flex flex-col gap-3">
						<Skeleton className="h-32 w-full rounded-2xl" />
						<Skeleton className="h-32 w-full rounded-2xl" />
					</div>
				</Card.Root>
			</div>
		</div>
	)
}
