'use client'

import { useSuspenseQuery } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { Skeleton } from '@/components/ui'
import { clanQueries } from '@/entities/clan'
import { mskDate, mskHour } from '@/lib/date'
import { useClanAbsence } from '../../hooks/useClanAbsence'
import { AbsenceForm } from './AbsenceForm'
import { AbsenceList } from './AbsenceList'
import { DEADLINE_MSK_HOUR } from './absence.const'
import { DeadlineNotice } from './DeadlineNotice'

export default function ClanAbsenceView() {
	const { data: profile } = useSuspenseQuery(clanQueries.getMe())
	const clanId = profile?.clan?.id
	if (!clanId) return null

	return (
		<ClanAbsenceContent clanId={clanId} currentUserId={profile?.user_id} />
	)
}

function ClanAbsenceContent({
	clanId,
	currentUserId,
}: {
	clanId: string
	currentUserId?: number
}) {
	const t = useTranslations()
	const {
		date,
		setDate,
		absences,
		isLoading,
		selected,
		stageSel,
		note,
		setNote,
		myAbsence,
		saveMutation,
		removeMutation,
		memberName,
		toggleEvent,
		toggleStage,
	} = useClanAbsence(clanId, currentUserId)

	if (isLoading) {
		return (
			<div className="flex flex-col gap-2">
				<Skeleton className="h-16 w-full" />
				<Skeleton className="h-40 w-full" />
			</div>
		)
	}

	const canLeaveToday = mskHour() < DEADLINE_MSK_HOUR

	return (
		<div className="flex flex-col gap-4">
			<div className="flex flex-col gap-1">
				<h2 className="text-[0.8125rem] text-white">
					{t('clan.absence.title')}
				</h2>
				<p className="text-muted-foreground font-mono text-[0.625rem] leading-relaxed">
					{t('clan.absence.desc', {
						hour: String(DEADLINE_MSK_HOUR).padStart(2, '0'),
					})}
				</p>
			</div>

			<DeadlineNotice canLeaveToday={canLeaveToday} />

			<AbsenceForm
				date={date}
				hasAbsence={myAbsence != null}
				isRemoving={removeMutation.isPending}
				isSaving={saveMutation.isPending}
				minDate={mskDate()}
				note={note}
				onDateChange={setDate}
				onNoteChange={setNote}
				onRemove={() => removeMutation.mutate()}
				onSave={() => saveMutation.mutate()}
				onToggleEvent={toggleEvent}
				onToggleStage={toggleStage}
				selected={selected}
				stageSel={stageSel}
			/>

			<AbsenceList
				absences={absences ?? []}
				date={date}
				memberName={memberName}
			/>
		</div>
	)
}
