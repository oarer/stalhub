import { Icon } from '@iconify/react'
import { Card } from '@/components/app-ui/card'

export function StatCard({
	icon,
	label,
	value,
}: {
	icon: string
	label: string
	value: number | string
}) {
	return (
		<Card.Root className="flex items-center gap-4">
			<span className="border-border/70 text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-xl border bg-white/2">
				<Icon className="text-base" icon={icon} />
			</span>
			<div>
				<p className="text-muted-foreground font-mono text-[0.625rem] leading-relaxed">
					{label}
				</p>
				<p className="font-mono text-[15px] text-white">{value}</p>
			</div>
		</Card.Root>
	)
}
