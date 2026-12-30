'use client'

import { Icon } from '@iconify/react'

import { useTranslations } from 'next-intl'
import { Card } from '@/components/app-ui/card'
import type { GrenadeStageEvent } from '@/types/clan/clan.type'

interface GrenadeTopEntry {
	character: string
	total: number
}

interface GrenadeTopListProps {
	latestEvent: GrenadeStageEvent | null
	grenadeTop: GrenadeTopEntry[]
}

export function GrenadeTopList({
	latestEvent,
	grenadeTop,
}: GrenadeTopListProps) {
	const t = useTranslations()

	return (
		<Card.Root className="flex flex-col gap-4 p-5 sm:p-7">
			<div className="flex items-center gap-3">
				<span className="border-border/70 text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-xl border bg-white/2">
					<Icon className="text-base" icon="lucide:bomb" />
				</span>
				<h2 className="text-[0.8125rem] text-white">
					{t('clan.dashboard.grenadesTitle')}
				</h2>
			</div>
			{latestEvent && (
				<p className="text-muted-foreground font-mono text-[0.625rem] leading-relaxed">
					{t('clan.dashboard.grenadesLine', {
						count: latestEvent.stages.length,
						date: latestEvent.raid_date
							.split('-')
							.reverse()
							.join('.'),
						label: t(`clan.stage.${latestEvent.event_type}`),
					})}
				</p>
			)}
			{grenadeTop.length === 0 ? (
				<p className="text-muted-foreground py-4 text-center font-mono text-[0.625rem]">
					{t('clan.dashboard.noGrenades')}
				</p>
			) : (
				<div className="flex flex-col gap-1">
					{grenadeTop.map((g, i) => {
						const maxTotal = grenadeTop[0]?.total ?? 0
						const pct =
							maxTotal > 0 ? (g.total / maxTotal) * 100 : 0
						return (
							<div
								className="flex items-center gap-3 border-b border-white/6 py-3 last:border-b-0"
								key={g.character}
							>
								<span
									className={`text-foreground w-5 text-center font-mono text-xs`}
								>
									{i + 1}
								</span>
								<div className="flex-1">
									<div className="flex items-center justify-between">
										<span className="text-sm">
											{g.character}
										</span>
										<span className={`font-mono text-sm`}>
											{g.total.toLocaleString()}
										</span>
									</div>
									<div className="bg-muted mt-1 h-1.5 w-full overflow-hidden rounded-full">
										<div
											className="from-muted/50 to-primary h-full rounded-full bg-linear-to-r transition-all"
											style={{ width: `${pct}%` }}
										/>
									</div>
								</div>
							</div>
						)
					})}
				</div>
			)}
		</Card.Root>
	)
}
