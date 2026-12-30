'use client'

import { Icon } from '@iconify/react'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { Badge } from '@/components/app-ui/badge'
import { Button } from '@/components/app-ui/button'
import { Card } from '@/components/app-ui/card'
import Avatar from '@/components/app-ui/user-avatar'
import HoverUserCard from '@/components/domain/user/HoverUserCard'
import Username from '@/components/domain/user/Username'
import { Tooltip } from '@/components/ui'
import { cn } from '@/shared/lib/cn'
import type { ClanSchedule } from '@/types/clan/clan.type'
import { TOURNAMENT_DAYS } from '@/types/clan/clan.type'
import {
	ABSENCE_RATE_THRESHOLD,
	ATTENDANCE_FILTERS,
	ATTENDANCE_THRESHOLD,
	type AttendanceFilter,
	KD_REF,
	type KickRow,
} from './chart.utils'

interface KickListProps {
	rows: KickRow[]
	attendanceType: AttendanceFilter
	onAttendanceTypeChange: (value: AttendanceFilter) => void
	schedule: ClanSchedule
}

function chanceColor(chance: number) {
	if (chance >= 70) return 'bg-red-500'
	if (chance >= 40) return 'bg-orange-500'
	return 'bg-yellow-500'
}

export function KickList({
	rows,
	attendanceType,
	onAttendanceTypeChange,
	schedule,
}: KickListProps) {
	const t = useTranslations()

	return (
		<Card.Root className="flex flex-col gap-4">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<div className="flex items-center gap-3">
					<span className="border-destructive/40 text-destructive flex size-10 shrink-0 items-center justify-center rounded-xl border bg-white/2">
						<Icon className="text-base" icon="lucide:user-x" />
					</span>
					<h2 className="text-[0.8125rem] text-white">
						{t('clan.charts.kickTitle')}
					</h2>
					<Tooltip.Root position="top">
						<Tooltip.Trigger underline={false}>
							<Icon
								className="text-card-foreground size-4"
								icon="lucide:circle-help"
							/>
						</Tooltip.Trigger>
						<Tooltip.Content>
							<div className="flex flex-col gap-1.5 py-0.5">
								<p className="text-muted-foreground">
									{t('clan.charts.scheduleTooltip', {
										tournament: TOURNAMENT_DAYS,
										brawl: schedule.brawls_per_week,
										mandatory: schedule.brawls_mandatory
											? 'yes'
											: 'no',
									})}
								</p>
								<p>
									{t('clan.charts.kickCriteria', {
										attendance: Math.round(
											ATTENDANCE_THRESHOLD * 100
										),
										absences: Math.round(
											ABSENCE_RATE_THRESHOLD * 100
										),
									})}
								</p>
								<p>
									{t('clan.charts.kickChanceHint', {
										kd: KD_REF,
									})}
								</p>
								<p className="text-muted-foreground">
									{t('clan.charts.attendanceHint')}
								</p>
							</div>
						</Tooltip.Content>
					</Tooltip.Root>
					{rows.length > 0 && (
						<Badge variant="secondary">
							<span className="font-mono">{rows.length}</span>
						</Badge>
					)}
				</div>
				<div className="border-border/70 flex items-center gap-2 rounded-xl border bg-white/2 p-1">
					{ATTENDANCE_FILTERS.map((f) => (
						<Button
							className={cn(
								'text-card-foreground',
								attendanceType === f.value && 'bg-primary/40'
							)}
							key={f.value}
							onClick={() => onAttendanceTypeChange(f.value)}
							size={'sm'}
							variant={'ghost'}
						>
							{t(f.label)}
						</Button>
					))}
				</div>
			</div>

			{rows.length === 0 ? (
				<div className="text-foreground flex flex-col items-center gap-3 py-10">
					<Icon className="text-4xl" icon="lucide:shield-check" />
					<p className="text-sm">{t('clan.charts.noCandidates')}</p>
				</div>
			) : (
				<div className="mt-3 overflow-x-auto">
					<div className="flex min-w-160 flex-col gap-2">
						{rows.map((row) => (
							<div
								className="border-border/70 flex items-center gap-3 rounded-xl border bg-white/2 p-3"
								key={row.name}
							>
								<div className="flex size-9 flex-none items-center justify-center overflow-hidden rounded-full">
									{row.user ? (
										<Avatar
											height={36}
											id={row.user.id}
											username={row.user.username}
											width={36}
										/>
									) : (
										<div className="bg-destructive/15 text-destructive flex size-9 items-center justify-center rounded-full text-sm">
											{row.name.charAt(0)}
										</div>
									)}
								</div>
								<div className="w-44 flex-none">
									<div className="flex items-center gap-1.5">
										<p className="truncate text-sm">
											{row.name}
										</p>
										{row.user && (
											<HoverUserCard id={row.user.id}>
												<Link
													className={`text-foreground truncate font-mono text-xs`}
													href={`/users/${row.user.id}`}
												>
													<Username user={row.user} />
												</Link>
											</HoverUserCard>
										)}
									</div>
									<p className="text-xs">
										{t(`player.rank.${row.rank}`)}
									</p>
								</div>
								<div className="flex flex-1 flex-wrap items-center gap-1.5">
									<Badge variant="secondary">
										{t('clan.charts.kdBadge', {
											value: row.kd.toFixed(2),
										})}
									</Badge>
									<Badge
										className={`font-mono text-[11px]`}
										variant="secondary"
									>
										{t('clan.charts.attendanceBadge', {
											value:
												row.attendedRate === null
													? '—'
													: `${Math.round(row.attendedRate * 100)}% (${row.attended}/${row.total})`,
										})}
									</Badge>
									<Badge variant="secondary">
										{t('clan.charts.absenceBadge', {
											value:
												row.absenceRate === null
													? '—'
													: `${Math.round(row.absenceRate * 100)}% (${row.absenceDays}/${row.mandatoryDays})`,
										})}
									</Badge>
								</div>
								<div className="flex w-36 flex-none flex-col gap-1">
									<div className="flex items-center justify-between gap-2">
										<span className="text-foreground text-xs">
											{t('clan.charts.kickChanceLabel')}
										</span>
										<span className="text-sm">
											{row.chance}%
										</span>
									</div>
									<div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
										<div
											className={cn(
												'h-full rounded-full transition-all',
												chanceColor(row.chance)
											)}
											style={{
												width: `${row.chance}%`,
											}}
										/>
									</div>
								</div>
							</div>
						))}
					</div>
				</div>
			)}
		</Card.Root>
	)
}
