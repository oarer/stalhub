'use client'

import { Icon } from '@iconify/react'
import Image from 'next/image'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { allianceBackground } from '@/entities/user'
import type { Regions } from '@/types/api.type'
import type { PlayerResponse } from '@/types/player.type'

interface Props {
	character: PlayerResponse
	region: Regions
}

export function CharacterCard({ character, region }: Props) {
	const t = useTranslations()

	return (
		<Link
			className={`${allianceBackground[character.alliance] ?? 'bg-white/2'} flex items-center gap-3 rounded-2xl border border-white/6 p-3 transition-all hover:brightness-110`}
			href={`/player/${region}/${character.username}`}
		>
			<div className="bg-card/60 rounded-xl border border-white/6 p-1.5">
				{character.alliance ? (
					<Image
						alt={character.alliance}
						height={28}
						src={`/images/alliance/${character.alliance}.png`}
						width={28}
					/>
				) : (
					<Icon className="size-7" icon="lucide:user" />
				)}
			</div>

			<div className="flex flex-col gap-0.5">
				<h3 className="truncate text-[0.8125rem] font-semibold text-white">
					{character.username}
				</h3>

				{character.clan && (
					<span className="text-muted-foreground text-xs">
						{character.clan.info.name} ·{' '}
						{t(`player.rank.${character.clan.member.rank}`)}
					</span>
				)}
			</div>
		</Link>
	)
}
