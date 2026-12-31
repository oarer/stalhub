'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { forwardRef } from 'react'
import { unbounded } from '@/app/fonts'
import { Card } from '@/components/ui'
import type { ClanSquad, ClanSquadMember } from '@/types/clan/clan.type'

interface SquadPngTemplateProps {
	squads: ClanSquad[]
	absentUserIds: Set<number>
	mapLabel: string
}

export const SquadPngTemplate = forwardRef<
	HTMLDivElement,
	SquadPngTemplateProps
>(function SquadPngTemplate({ squads, absentUserIds, mapLabel }, ref) {
	const t = useTranslations()

	return (
		<div className="bg-card w-7xl p-8 text-white" ref={ref}>
			<h1
				className={`${unbounded.className} text-primary text-2xl tracking-[3] uppercase`}
			>
				stalhub.dev
			</h1>
			<header className="mb-6 flex items-center justify-between gap-8">
				<h2
					className={`${unbounded.className} text-destructive max-w-160 text-3xl`}
				>
					{t('clan.squads.png.title', { map: mapLabel })}
				</h2>
				<div className="flex gap-4">
					<div
						className={`border-border/70 bg-card rounded-2xl border px-4 py-1 text-right font-mono`}
					>
						<p className="text-foreground text-[13px]">
							{t('clan.squads.png.squadCount')}
						</p>
						<p className="text-primary font-mono text-lg">
							{squads.length}
						</p>
					</div>
					<div
						className={`border-border/70 bg-card rounded-2xl border px-4 py-1 text-right font-mono`}
					>
						<p className="text-foreground text-[13px]">
							{t('clan.squads.png.membersCount')}
						</p>
						<p className="text-primary font-mono text-lg">
							{squads.reduce(
								(sum, s) => sum + s.members.length,
								0
							)}
						</p>
					</div>
				</div>
			</header>
			<div
				className={`border-border/70 bg-card mb-6 flex w-fit items-center gap-6 rounded-2xl border px-4 py-2 font-mono text-xs`}
			>
				<span className="text-foreground flex items-center gap-2">
					<span className="size-3 rounded border border-amber-500/60 bg-amber-500/10" />
					{t('clan.squads.png.leader')}
				</span>
				<span className="text-foreground flex items-center gap-2">
					<span className="border-destructive/60 bg-destructive/10 size-3 rounded border" />
					{t('clan.squads.png.absent')}
				</span>
			</div>
			<div className="grid grid-cols-3 gap-6">
				{squads.map((squad) => (
					<SquadPngCard
						absentUserIds={absentUserIds}
						key={squad.id}
						squad={squad}
					/>
				))}
			</div>
		</div>
	)
})

function SquadPngCard({
	squad,
	absentUserIds,
}: {
	squad: ClanSquad
	absentUserIds: Set<number>
}) {
	const members = [...squad.members].sort((a, b) => a.slot - b.slot)

	return (
		<Card.Root className="flex flex-col gap-3 p-5">
			<div className="flex items-center justify-between gap-2">
				<p
					className={`${unbounded.className} text-md truncate tracking-widest uppercase`}
				>
					{squad.name}
				</p>
				<span className={`text-foreground font-mono text-sm`}>
					{squad.members.length}/5
				</span>
			</div>
			{squad.leader && (
				<div className="flex items-center gap-1.5 text-amber-500">
					<Icon className="text-sm" icon="lucide:crown" />
					<span className={`truncate font-mono text-sm`}>
						{squad.leader.member.name}
					</span>
				</div>
			)}
			<div className="flex flex-col gap-2">
				{Array.from({ length: 5 }, (_, slot) => {
					const member = members.find((m) => m.slot === slot)
					return (
						<SquadSlotPng
							absentUserIds={absentUserIds}
							isLeader={squad.leader_id === member?.id}
							key={slot}
							member={member}
							slot={slot}
						/>
					)
				})}
			</div>
		</Card.Root>
	)
}

function SquadSlotPng({
	member,
	absentUserIds,
	isLeader,
}: {
	slot: number
	member: ClanSquadMember | undefined
	absentUserIds: Set<number>
	isLeader: boolean
}) {
	const t = useTranslations()
	const isAbsent =
		member?.member.user_id != null &&
		absentUserIds.has(member.member.user_id as number)

	return (
		<div
			className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-1.5 ${
				member
					? isAbsent
						? 'border-destructive/60 bg-destructive/10'
						: isLeader
							? 'border-amber-500/60 bg-amber-500/10'
							: 'border-border/70 bg-card/40'
					: 'border-border/70 border-dashed'
			}`}
		>
			{member ? (
				<>
					<p className={`truncate font-mono text-sm`}>
						{member.member.name}
					</p>
					<p className="text-foreground font-mono text-xs">
						{t(`player.rank.${member.member.rank}`)}
					</p>
				</>
			) : (
				<p className={`text-foreground/70 font-mono text-sm`}>
					{t('clan.squads.png.empty')}
				</p>
			)}
		</div>
	)
}
