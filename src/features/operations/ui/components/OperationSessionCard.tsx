'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { Badge } from '@/components/app-ui/badge'
import { Card } from '@/components/app-ui/card'
import { formatDate } from '@/lib/date'
import type { OperationSession } from '@/types/operations/operation.type'

export function formatDuration(seconds: number): string {
	const mins = Math.floor(seconds / 60)
	const secs = Math.round(seconds % 60)
	if (mins <= 0) return `${secs}s`
	return `${mins}m ${secs}s`
}

export default function OperationSessionCard({
	session,
}: {
	session: OperationSession
}) {
	const t = useTranslations()

	return (
		<Card.Root>
			<Card.Content className="flex flex-col gap-3">
				<div className="flex items-center justify-between gap-2">
					<div className="flex min-w-0 items-center gap-2">
						<Icon
							className="shrink-0 text-xl"
							icon="lucide:siren"
						/>
						<h2 className="truncate font-medium">
							{t(`player.operations.type.${session.map}`)}
						</h2>
					</div>
					<Badge>
						{t('player.operations.difficulty')}{' '}
						<span className={`font-mono`}>
							{session.difficulty}
						</span>
					</Badge>
				</div>

				<div className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold">
					<span className={`flex items-center gap-1 font-mono`}>
						<Icon className="text-base" icon="lucide:calendar" />
						{formatDate(session.startTime, 'datetime')}
					</span>
					<span className={`flex items-center gap-1 font-mono`}>
						<Icon className="text-base" icon="lucide:timer" />
						{formatDuration(session.sessionDurationSeconds)}
					</span>
					<span className="flex items-center gap-1 font-mono">
						<Icon className="text-base" icon="lucide:gift" />
						{session.difficultyReward}
					</span>
					<span className="flex items-center gap-1 font-medium">
						<Icon className="text-base" icon="lucide:users" />
						{t('player.operations.participants', {
							count: session.participants.length,
						})}
					</span>
				</div>

				{session.participants.length > 0 && (
					<div className="flex flex-wrap gap-1">
						{session.participants.map((p) => (
							<span
								className="bg-card text-foreground rounded-md px-1.5 py-0.5 text-xs font-medium"
								key={p.username}
							>
								{p.username}
							</span>
						))}
					</div>
				)}
			</Card.Content>
		</Card.Root>
	)
}
