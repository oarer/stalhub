'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/app-ui/button'
import { Tooltip } from '@/components/ui'
import type { Session } from '@/entities/user'
import { formatDate } from '@/lib/date'
import { dateSince } from '@/lib/time'
import { cn } from '@/shared/lib/cn'
import { SettingsSection } from './SettingsSection'

export function SessionsSection({
	sessions,
	onDelete,
	onDeleteAll,
}: {
	sessions: Session[] | undefined
	onDelete: (id: number) => void
	onDeleteAll: () => void
}) {
	const t = useTranslations()

	return (
		<SettingsSection
			description={t('me.settings.sessionsDesc')}
			title={t('me.settings.sessions')}
		>
			<div className="flex flex-col gap-4">
				{sessions && sessions.length > 1 && (
					<div className="flex justify-end">
						<Button
							onClick={onDeleteAll}
							size="sm"
							variant="danger"
						>
							{t('me.settings.endAll')}
						</Button>
					</div>
				)}

				<div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
					{sessions?.map((session) => (
						<div
							className={cn(
								'flex flex-col gap-3 rounded-xl border border-white/6 bg-white/2 p-4',
								session.is_self && 'border-primary/50'
							)}
							key={session.id}
						>
							<div className="flex flex-col gap-1">
								<span className="font-mono text-[0.75rem] text-white/90">
									{session.browser} ·{' '}
									{session.browser_version}
								</span>
							</div>
							{session.ip && (
								<p className="text-muted-foreground font-mono text-[0.625rem]">
									IP:{' '}
									<span className="blur-xs transition-all hover:blur-none">
										{session.ip}
									</span>
								</p>
							)}
							<div className="text-muted-foreground font-mono text-[0.625rem]">
								<Tooltip.Root>
									<Tooltip.Trigger>
										{dateSince(session.last_accessed, t)}{' '}
										{t('me.settings.ago')}
									</Tooltip.Trigger>
									<Tooltip.Content>
										{formatDate(session.last_accessed)}
									</Tooltip.Content>
								</Tooltip.Root>
							</div>
							<Button
								className="w-full py-1"
								onClick={() => onDelete(session.id)}
								size="sm"
								variant="danger"
							>
								<Icon
									className="text-destructive text-base"
									icon="lucide:x"
								/>
							</Button>
						</div>
					))}
				</div>
			</div>
		</SettingsSection>
	)
}
