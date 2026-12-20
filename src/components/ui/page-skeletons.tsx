import { Card, CardContent } from './card'
import { Skeleton } from './skeleton'

export function PageTitleSkeleton({
	titleClass = 'h-9 w-64',
	subtitleClass = 'h-5 w-48',
	center = false,
}: {
	titleClass?: string
	subtitleClass?: string | null
	center?: boolean
}) {
	return (
		<div
			className={`flex flex-col gap-2 ${center ? 'items-center text-center' : ''}`}
		>
			<Skeleton className={titleClass} />
			{subtitleClass ? <Skeleton className={subtitleClass} /> : null}
		</div>
	)
}

export function FilterBarSkeleton({ className }: { className?: string }) {
	return (
		<div className={`flex flex-wrap items-center gap-3 ${className ?? ''}`}>
			<Skeleton className="h-10 w-full max-w-lg" />
			<Skeleton className="h-9 w-24" />
			<Skeleton className="h-9 w-24" />
		</div>
	)
}

export function GridCardsSkeleton({
	count = 6,
	className,
	cardClass = 'h-64 w-full',
}: {
	count?: number
	className?: string
	cardClass?: string
}) {
	return (
		<div
			className={`grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 ${className ?? ''}`}
		>
			{Array.from({ length: count }).map((_, index) => (
				<Skeleton className={cardClass} key={index} />
			))}
		</div>
	)
}

export function ArticleCardsSkeleton({ count = 4 }: { count?: number }) {
	return (
		<div className="grid grid-cols-1 gap-3 md:grid-cols-2">
			{Array.from({ length: count }).map((_, index) => (
				<div
					className="border-border bg-card flex flex-col gap-3 rounded-2xl border p-4"
					key={index}
				>
					<Skeleton className="h-6 w-3/4" />
					<div className="flex items-center gap-3">
						<Skeleton className="h-4 w-24" />
						<Skeleton className="h-4 w-20" />
					</div>
					<Skeleton className="h-4 w-full" />
					<Skeleton className="h-4 w-2/3" />
				</div>
			))}
		</div>
	)
}

export function ListRowsSkeleton({
	count = 5,
	rowClass = 'h-16 w-full',
	className,
}: {
	count?: number
	rowClass?: string
	className?: string
}) {
	return (
		<div className={`flex flex-col gap-2 ${className ?? ''}`}>
			{Array.from({ length: count }).map((_, index) => (
				<Skeleton className={rowClass} key={index} />
			))}
		</div>
	)
}

export function TableSkeleton({
	rows = 8,
	cols = 5,
}: {
	rows?: number
	cols?: number
}) {
	return (
		<Card>
			<CardContent className="flex flex-col gap-3 p-4">
				<div className="flex gap-4">
					{Array.from({ length: cols }).map((_, index) => (
						<Skeleton className="h-5 w-full" key={index} />
					))}
				</div>
				{Array.from({ length: rows }).map((_, row) => (
					<div className="flex gap-4" key={row}>
						{Array.from({ length: cols }).map((_, col) => (
							<Skeleton className="h-5 w-full" key={col} />
						))}
					</div>
				))}
			</CardContent>
		</Card>
	)
}

export function PaginationSkeleton() {
	return (
		<div className="flex items-center justify-center gap-2">
			<Skeleton className="size-9" />
			<Skeleton className="size-9" />
			<Skeleton className="size-9" />
			<Skeleton className="h-9 w-24" />
		</div>
	)
}

export function FormSkeleton({ fields = 5 }: { fields?: number }) {
	return (
		<Card>
			<CardContent className="flex flex-col gap-4 p-4">
				{Array.from({ length: fields }).map((_, index) => (
					<div className="flex flex-col gap-2" key={index}>
						<Skeleton className="h-4 w-32" />
						<Skeleton className="h-10 w-full" />
					</div>
				))}
				<Skeleton className="h-10 w-40" />
			</CardContent>
		</Card>
	)
}

export function StatsGridSkeleton({ count = 4 }: { count?: number }) {
	return (
		<div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
			{Array.from({ length: count }).map((_, index) => (
				<Skeleton className="h-24 w-full" key={index} />
			))}
		</div>
	)
}
