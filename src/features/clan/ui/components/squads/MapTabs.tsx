'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import type { ReactNode } from 'react'
import { Badge } from '@/components/app-ui/badge'
import { Card } from '@/components/app-ui/card'
import { Tabs } from '@/components/ui'
import type { SquadMap } from '@/types/clan/clan.type'
import { MAX_SQUADS_PER_MAP, SQUAD_MAPS } from './squads.const'

interface MapTabsProps {
	activeMap: SquadMap
	squadCount: number
	squadsByMap: Record<SquadMap, number>
	isOfficer: boolean
	isCreating: boolean
	onActiveMapChange: (map: SquadMap) => void
	onCreateSquad: (map: SquadMap) => void
	children: ReactNode
}

export function MapTabs({
	activeMap,
	squadCount,
	squadsByMap,
	isOfficer,
	isCreating,
	onActiveMapChange,
	onCreateSquad,
	children,
}: MapTabsProps) {
	const t = useTranslations()
	const remaining = MAX_SQUADS_PER_MAP - squadCount
	const placeholderCount = isOfficer ? Math.min(2, Math.max(remaining, 0)) : 0

	return (
		<Tabs.Root
			className="flex flex-col gap-4"
			onValueChange={(value) => onActiveMapChange(value as SquadMap)}
			value={activeMap}
		>
			<div className="flex items-center gap-2">
				<Tabs.List className="grid w-full flex-1 grid-cols-1 gap-2 rounded-xl ring-transparent sm:grid-cols-3">
					{SQUAD_MAPS.map((map) => (
						<Tabs.Trigger
							className="min-w-0 flex-1 gap-2"
							key={map.value}
							value={map.value}
						>
							<Icon
								className="shrink-0 text-lg"
								icon={map.icon}
							/>
							<span className="truncate">{t(map.label)}</span>
							{(squadsByMap[map.value] ?? 0) > 0 && (
								<span className="bg-accent rounded-md px-1.5 py-0.5 font-mono text-xs">
									{squadsByMap[map.value]}
								</span>
							)}
						</Tabs.Trigger>
					))}
				</Tabs.List>
				<Badge
					className="shrink-0 font-mono"
					title={t('clan.squads.squadCountHint')}
					variant="secondary"
				>
					{t('clan.squads.squadCount', {
						count: squadCount,
						max: MAX_SQUADS_PER_MAP,
					})}
				</Badge>
			</div>
			<div className="grid grid-cols-1 items-start gap-3 2xl:grid-cols-2">
				{children}
				{Array.from({ length: placeholderCount }, (_, i) => (
					<button
						className="border-border/70 text-muted-foreground hover:border-primary/50 flex min-h-44 cursor-pointer flex-col items-center justify-center gap-1 rounded-3xl border border-dashed bg-white/2 px-5 py-8 transition-colors hover:bg-white/4"
						disabled={isCreating}
						key={`${activeMap}-new-${squadCount + i}`}
						onClick={() => onCreateSquad(activeMap)}
						type="button"
					>
						<Icon className="text-2xl" icon="lucide:plus" />
						<span className="text-sm">
							{t('clan.squads.newSquad')}
						</span>
						<span className="text-muted-foreground font-mono text-xs">
							{t('clan.squads.squadSlot', {
								n: squadCount + i + 1,
								max: MAX_SQUADS_PER_MAP,
							})}
						</span>
					</button>
				))}
			</div>
			{squadCount === 0 && (
				<Card.Root className="flex flex-col items-center gap-3 py-8 text-center">
					<span className="border-border/70 text-muted-foreground flex size-12 shrink-0 items-center justify-center rounded-xl border bg-white/2">
						<Icon className="text-xl" icon="lucide:map-pinned" />
					</span>
					<h2 className="text-[0.8125rem] text-white">
						{t('clan.squads.noSquadsHere')}
					</h2>
					{isOfficer && (
						<p className="text-muted-foreground font-mono text-[0.625rem] leading-relaxed">
							{t('clan.squads.createFirstHint')}
						</p>
					)}
				</Card.Root>
			)}
		</Tabs.Root>
	)
}
