'use client'

import { useTranslations } from 'next-intl'
import { Badge } from '@/components/app-ui/badge'
import { STAGE_TYPE_COLORS } from '@/features/clan/ui/clan.const'
import { formatDate } from '@/lib/date'
import type { StageSession } from '@/types/clan/clan.type'

export function SessionCard({ session }: { session: StageSession }) {
	const t = useTranslations()

	return (
		<div className="border-border/70 smooth rounded-2xl border bg-white/2 p-3">
			<div className="flex items-start justify-between">
				<div className="flex flex-col gap-0.5">
					<div className="flex items-center gap-2">
						<Badge
							className={STAGE_TYPE_COLORS[session.type] ?? ''}
							variant="secondary"
						>
							{t(`clan.stage.${session.type}`)}
						</Badge>
						<span
							className={`rounded px-1.5 py-0.5 text-xs ${
								session.victory
									? 'text-success bg-green-500/20'
									: 'text-destructive bg-red-500/20'
							}`}
						>
							{session.victory
								? t('clan.common.victory')
								: t('clan.common.defeat')}
						</span>
						<span>{session.map_name}</span>
					</div>
					<p className={`text-foreground font-mono text-[11px]`}>
						{formatDate(session.started_at)}
					</p>
				</div>
			</div>
		</div>
	)
}
