'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { Badge } from '@/components/app-ui/badge'
import { Card } from '@/components/app-ui/card'
import type { Absence } from '@/types/clan/clan.type'
import { EVENT_OPTIONS } from './absence.const'

interface AbsenceListProps {
	date: string
	absences: Absence[]
	memberName: (user_id: number) => string
}

export function AbsenceList({ date, absences, memberName }: AbsenceListProps) {
	const t = useTranslations()

	return (
		<Card.Root className="flex flex-col gap-4">
			<div className="flex items-center gap-3">
				<span className="border-border/70 text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-xl border bg-white/2">
					<Icon className="text-base" icon="lucide:calendar-x" />
				</span>
				<h2 className="text-[0.8125rem] text-white">
					{t('clan.absence.listTitle', { date })}
				</h2>
			</div>
			{absences?.length === 0 && (
				<p className="text-muted-foreground py-4 text-center font-mono text-[0.625rem]">
					{t('clan.absence.empty')}
				</p>
			)}
			<div className="flex flex-col gap-2">
				{absences?.map((absence) => (
					<div
						className="border-border/70 flex items-center gap-3 rounded-xl border bg-white/2 p-3"
						key={absence.id}
					>
						<div className="bg-primary/20 flex size-9 flex-none items-center justify-center rounded-full">
							{memberName(absence.user_id).charAt(0)}
						</div>
						<div className="flex flex-col">
							<div className="flex gap-2">
								<p className="text-sm">
									{memberName(absence.user_id)}
								</p>
								<div className="flex flex-wrap gap-1">
									{absence.events.map((e) => (
										<Badge
											className="font-mono"
											key={e.event_type}
											variant="secondary"
										>
											{t(
												EVENT_OPTIONS.find(
													(o) =>
														o.value === e.event_type
												)?.label ??
													`clan.events.${e.event_type}`
											)}
											{e.stages?.length
												? ` · ${e.stages.join(', ')}`
												: ''}
										</Badge>
									))}
								</div>
							</div>
							{absence.note && (
								<p className="text-muted-foreground text-xs">
									{absence.note}
								</p>
							)}
						</div>
					</div>
				))}
			</div>
		</Card.Root>
	)
}
