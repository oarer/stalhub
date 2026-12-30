import { Skeleton } from '@/components/ui'

export default function LoadingUser() {
	return (
		<div className="grid min-w-0 grid-cols-1 gap-7 md:grid-cols-[27%_70%]">
			<Skeleton className="h-54 w-full" />
			<Skeleton className="h-64 w-full" />
		</div>
	)
}
