import { Skeleton } from '@/components/ui'

export default function UnoSeasonsLoading() {
	return (
		<div className="flex min-w-0 flex-col gap-7">
			<Skeleton className="h-32 w-full max-w-3xl" />
			<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
				<Skeleton className="h-52" />
				<Skeleton className="h-52" />
				<Skeleton className="h-52" />
			</div>
		</div>
	)
}
