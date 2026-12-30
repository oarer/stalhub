'use client'

import { Icon } from '@iconify/react'
import { useMutation, useSuspenseQuery } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { useMemo, useState } from 'react'
import { Card } from '@/components/app-ui/card'
import { PageHeader } from '@/components/app-ui/page-header'
import { Skeleton, toast } from '@/components/ui'
import { clanQueries, clanService } from '@/entities/clan'
import { getQueryClient } from '@/providers/QueryProvider'
import type { GoldDropStatus } from '@/types/clan/clan.type'
import { AttendeesModal } from './components/gold/AttendeesModal'
import { GoldDropCard } from './components/gold/GoldDropCard'
import { useClanRoles } from './hooks/useClanRoles'

export default function ClanGoldView() {
	const { data: profile } = useSuspenseQuery(clanQueries.getMe())
	const clanId = profile?.clan?.id
	if (!clanId) return null

	return <ClanGoldContent clanId={clanId} />
}

function ClanGoldContent({ clanId }: { clanId: string }) {
	const t = useTranslations()
	const queryClient = getQueryClient()
	const { members, isOfficer } = useClanRoles()
	const { data: drops, isLoading } = useSuspenseQuery(
		clanQueries.getGoldDrops(clanId)
	)

	const [editDropId, setEditDropId] = useState<number | null>(null)
	const [selectedIds, setSelectedIds] = useState<number[]>([])

	const editDrop = drops?.find((d) => d.id === editDropId) ?? null

	const invalidate = () =>
		queryClient.invalidateQueries({ queryKey: ['clan', clanId, 'gold'] })

	const attendeesMutation = useMutation({
		mutationFn: ({
			dropId,
			member_ids,
		}: {
			dropId: number
			member_ids: number[]
		}) => clanService.setGoldAttendees(dropId, member_ids),
		onSuccess: () => {
			setEditDropId(null)
			invalidate()
		},
		onError: () => {
			toast.error(t('clan.gold.toasts.attendeesError'))
		},
	})

	const statusMutation = useMutation({
		mutationFn: ({
			dropId,
			status,
		}: {
			dropId: number
			status: GoldDropStatus
		}) => clanService.setGoldStatus(dropId, status),
		onSuccess: () => invalidate(),
		onError: () => {
			toast.error(t('clan.gold.toasts.statusError'))
		},
	})

	const attendeeIdSet = useMemo(() => {
		const set = new Set<number>()
		for (const drop of drops ?? []) {
			for (const a of drop.attendees) set.add(a.member_id)
		}
		return set
	}, [drops])

	const toggleMember = (member_id: number) => {
		setSelectedIds((prev) =>
			prev.includes(member_id)
				? prev.filter((id) => id !== member_id)
				: [...prev, member_id]
		)
	}

	return (
		<div className="flex min-w-0 flex-col gap-7">
			<PageHeader
				crumbs={[
					{ label: t('me.nav.home'), href: '/me' },
					{ label: t('me.nav.clan'), href: '/me/clan' },
					{ label: t('me.nav.gold') },
				]}
				description={t('clan.gold.desc')}
				title={t('clan.gold.title')}
			/>

			{isLoading ? (
				<div className="flex flex-col gap-2">
					<Skeleton className="h-16 w-full" />
					<Skeleton className="h-40 w-full" />
					<Skeleton className="h-40 w-full" />
				</div>
			) : (
				<div className="flex flex-col gap-4">
					{drops?.length === 0 && (
						<Card.Root className="flex flex-col items-center gap-2 py-8 text-center">
							<Icon
								className="text-muted-foreground text-4xl"
								icon="lucide:coins"
							/>
							<h3 className="text-[0.8125rem] text-white">
								{t('clan.gold.empty')}
							</h3>
						</Card.Root>
					)}

					{drops?.map((drop) => (
						<GoldDropCard
							drop={drop}
							isAttendeesPending={attendeesMutation.isPending}
							isOfficer={isOfficer}
							isStatusPending={statusMutation.isPending}
							key={drop.id}
							onClaim={() =>
								statusMutation.mutate({
									dropId: drop.id,
									status: 'CLAIMED',
								})
							}
							onOpenAttendees={() => {
								setSelectedIds(
									drop.attendees.map((a) => a.member_id)
								)
								setEditDropId(drop.id)
							}}
						/>
					))}
				</div>
			)}

			<AttendeesModal
				attendeeIdSet={attendeeIdSet}
				drop={editDrop}
				isPending={attendeesMutation.isPending}
				members={members ?? []}
				onOpenChange={(open) => {
					if (!open) setEditDropId(null)
				}}
				onSave={() => {
					if (editDropId != null) {
						attendeesMutation.mutate({
							dropId: editDropId,
							member_ids: selectedIds,
						})
					}
				}}
				onToggleMember={toggleMember}
				selectedIds={selectedIds}
			/>
		</div>
	)
}
