import { unbounded } from '@/app/fonts'
import { Card } from '@/components/ui'
import { cn } from '@/shared/lib/cn'

export function ChartCard({
	title,
	action,
	children,
	className,
}: {
	title: string
	action?: React.ReactNode
	children: React.ReactNode
	className?: string
}) {
	return (
		<Card.Root className={cn('flex flex-col gap-4', className)}>
			<div className="flex flex-wrap items-center justify-between gap-2">
				<h2
					className={`${unbounded.className} text-card-foreground text-[0.8125rem]`}
				>
					{title}
				</h2>
				{action}
			</div>
			<div className="h-64">{children}</div>
		</Card.Root>
	)
}
