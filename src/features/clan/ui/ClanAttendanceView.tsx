'use client'

import { Icon } from '@iconify/react'
import { useSuspenseQuery } from '@tanstack/react-query'
import { useLocale, useTranslations } from 'next-intl'
import { useMemo, useState } from 'react'
import { Button } from '@/components/app-ui/button'
import { Card } from '@/components/app-ui/card'
import { Combobox } from '@/components/app-ui/combobox'
import { PageHeader } from '@/components/app-ui/page-header'
import { Table } from '@/components/app-ui/table'
import { Tooltip } from '@/components/ui'
import { clanQueries } from '@/entities/clan'
import type { AttendanceStatus } from '@/types/clan/clan.type'
import ClanAbsenceView from './components/absences/ClanAbsenceView'

const STATUS_ICON: Record<AttendanceStatus, string> = {
	PRESENT: 'lucide:circle-check',
	ABSENT: 'lucide:circle-x',
	EXCUSED: 'lucide:message-square-text',
	LATE: 'lucide:clock-3',
}

const STATUS_COLOR: Record<AttendanceStatus, string> = {
	PRESENT: 'text-emerald-500',
	ABSENT: 'text-destructive',
	EXCUSED: 'text-amber-500',
	LATE: 'text-sky-500',
}

const WEEKDAY_ORDER = ['1', '2', '3', '4', '5', '6', '0'] as const

const WEEKDAY_OPTIONS = WEEKDAY_ORDER.map((value) => ({
	value,
	label: `clan.attendance.weekday.${value}`,
}))

function dateWeekday(date: string) {
	const [year, month, day] = date.split('-').map(Number)
	return new Date(Date.UTC(year, month - 1, day)).getUTCDay()
}

function currentMonth() {
	const parts = new Intl.DateTimeFormat('en-CA', {
		year: 'numeric',
		month: '2-digit',
		timeZone: 'Europe/Moscow',
	}).formatToParts(new Date())
	const year = parts.find((part) => part.type === 'year')?.value
	const month = parts.find((part) => part.type === 'month')?.value
	return `${year}-${month}`
}

function shiftMonth(month: string, offset: number) {
	const [year, monthNumber] = month.split('-').map(Number)
	const date = new Date(Date.UTC(year, monthNumber - 1 + offset, 1))
	return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`
}

export default function ClanAttendanceView() {
	const t = useTranslations('clan.attendance')
	const locale = useLocale()
	const [month, setMonth] = useState(currentMonth)
	const { data: profile } = useSuspenseQuery(clanQueries.getMe())
	const clanId = profile?.clan?.id
	if (!clanId) return null

	return (
		<AttendanceContent
			clanId={clanId}
			locale={locale}
			month={month}
			setMonth={setMonth}
			t={t}
		/>
	)
}

function AttendanceContent({
	clanId,
	locale,
	month,
	setMonth,
	t,
}: {
	clanId: string
	locale: string
	month: string
	setMonth: (month: string) => void
	t: ReturnType<typeof useTranslations<'clan.attendance'>>
}) {
	const tAll = useTranslations()
	const { data } = useSuspenseQuery(
		clanQueries.getAttendanceMonth(clanId, month)
	)
	const [visibleWeekdays, setVisibleWeekdays] = useState<string[]>(() => [
		...WEEKDAY_ORDER,
	])
	const monthLabel = new Intl.DateTimeFormat(locale, {
		month: 'long',
		year: 'numeric',
		timeZone: 'Europe/Moscow',
	}).format(new Date(`${month}-01T12:00:00+03:00`))

	const days = useMemo(
		() =>
			data.days.filter((day) =>
				visibleWeekdays.includes(String(dateWeekday(day.date)))
			),
		[data.days, visibleWeekdays]
	)

	const hasSessions = data.days.some((day) => day.sessions.length > 0)
	const showTable = hasSessions && days.length > 0

	return (
		<div className="flex min-w-0 flex-col gap-7">
			<PageHeader
				crumbs={[
					{ label: tAll('me.nav.home'), href: '/me' },
					{ label: tAll('me.nav.clan'), href: '/me/clan' },
					{ label: tAll('me.nav.attendance') },
				]}
				title={t('title')}
			/>
			<div className="flex flex-col gap-4">
				<ClanAbsenceView />
				<div className="flex flex-wrap items-center justify-between gap-3">
					<div className="flex flex-wrap items-center gap-3">
						<span className="text-[0.75rem] text-white/90">
							{t('weekdaysFilter')}
						</span>
						<Combobox
							multiple
							onValuesChange={setVisibleWeekdays}
							options={WEEKDAY_OPTIONS}
							placeholder="clan.attendance.weekdaysFilter"
							values={visibleWeekdays}
						/>
					</div>
					<div className="border-border/70 flex items-center gap-2 rounded-xl border bg-white/2 p-1">
						<Button
							onClick={() => setMonth(shiftMonth(month, -1))}
							variant="secondary"
						>
							<Icon icon="lucide:chevron-left" />
						</Button>
						<span
							className={`min-w-40 text-center font-mono text-sm capitalize`}
						>
							{monthLabel}
						</span>
						<Button
							disabled={month >= currentMonth()}
							onClick={() => setMonth(shiftMonth(month, 1))}
							variant="secondary"
						>
							<Icon icon="lucide:chevron-right" />
						</Button>
					</div>
				</div>

				<Card.Root className="flex flex-wrap items-center gap-4">
					{(
						[
							'PRESENT',
							'ABSENT',
							'EXCUSED',
							'LATE',
						] as AttendanceStatus[]
					).map((status) => (
						<div className="flex items-center gap-1.5" key={status}>
							<Icon
								className={STATUS_COLOR[status]}
								icon={STATUS_ICON[status]}
							/>
							<span>{t(`status.${status}`)}</span>
						</div>
					))}
				</Card.Root>

				{!showTable ? (
					<Card.Root className="text-muted-foreground py-8 text-center font-mono text-[0.625rem]">
						{t('empty')}
					</Card.Root>
				) : (
					<Card.Root className="overflow-hidden">
						<Table.Root className="border-collapse">
							<Table.Header>
								<Table.Row>
									<Table.Head className="bg-card sticky left-0 z-20 min-w-48 p-3">
										{t('member')}
									</Table.Head>
									{days.map((day) => {
										const date = new Date(
											`${day.date}T12:00:00+03:00`
										)
										return (
											<Table.Head
												className="min-w-20 p-2 text-center"
												key={day.date}
											>
												<div className={`font-mono`}>
													{Number(day.date.slice(-2))}
												</div>
												<div className="text-foreground/50 text-xs">
													{new Intl.DateTimeFormat(
														locale,
														{
															weekday: 'short',
															timeZone:
																'Europe/Moscow',
														}
													).format(date)}
												</div>
											</Table.Head>
										)
									})}
								</Table.Row>
							</Table.Header>
							<Table.Body>
								{data.members.map((member) => (
									<Table.Row key={member.name}>
										<Table.Head
											className="bg-card sticky left-0 z-10 h-auto min-w-48 p-3"
											scope="row"
										>
											{member.name}
										</Table.Head>
										{days.map((day) => (
											<Table.Cell
												className="text-center"
												key={day.date}
											>
												<div className="flex justify-center gap-1">
													{(
														member.days[day.date] ??
														[]
													).map((entry) => {
														const session =
															day.sessions.find(
																(session) =>
																	session.id ===
																	entry.session_id
															)

														const sessionLabel =
															session
																? [
																		t(
																			`type.${session.type}`
																		),
																		session.stage_number !=
																			null &&
																			`#${session.stage_number}`,
																	]
																		.filter(
																			Boolean
																		)
																		.join(
																			' · '
																		)
																: `#${entry.session_id}`

														const statusLabel = t(
															`status.${entry.status}`
														)

														const label = [
															sessionLabel,
															statusLabel,
															entry.note,
														]
															.filter(Boolean)
															.join(' — ')

														return (
															<Tooltip.Root
																key={
																	entry.session_id
																}
															>
																<Tooltip.Trigger
																	asChild
																>
																	<button
																		aria-label={
																			label
																		}
																		className="focus-visible:outline-primary inline-flex rounded-sm focus-visible:outline-2"
																		type="button"
																	>
																		<Icon
																			className={`text-xl ${STATUS_COLOR[entry.status]}`}
																			icon={
																				STATUS_ICON[
																					entry
																						.status
																				]
																			}
																		/>
																	</button>
																</Tooltip.Trigger>
																<Tooltip.Content>
																	{label}
																</Tooltip.Content>
															</Tooltip.Root>
														)
													})}
												</div>
											</Table.Cell>
										))}
									</Table.Row>
								))}
							</Table.Body>
						</Table.Root>
					</Card.Root>
				)}
			</div>
		</div>
	)
}
