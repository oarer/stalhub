'use client'

import { Icon } from '@iconify/react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/app-ui/button'
import { resolveImageUrl } from '@/lib/imageUrl'
import type { AwardNominee } from '@/types/awards.type'
import { weaponColor } from '../utils/weapon-color'
import { SocialLinks } from './SocialLinks'

interface NomineeCardProps {
	candidate: AwardNominee
	onVote: () => void
	selected: boolean
	disabled?: boolean
}

export function NomineeCard({
	candidate,
	onVote,
	selected,
	disabled = false,
}: NomineeCardProps) {
	const t = useTranslations('awards')
	const avatar = resolveImageUrl(candidate.avatar_url)

	return (
		<article className="group flex h-full flex-col gap-2">
			<div className="bg-muted relative aspect-square overflow-hidden rounded-lg transition-transform duration-300 group-hover:scale-[1.02]">
				{avatar ? (
					<Image
						alt={candidate.name}
						className="object-cover"
						fill
						sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 20vw"
						src={avatar}
					/>
				) : (
					<div className="from-primary/25 via-card to-primary/10 flex h-full items-center justify-center bg-linear-to-br">
						<Icon
							className="text-primary/70 text-4xl"
							icon="lucide:sparkles"
						/>
					</div>
				)}
			</div>

			<h3
				className="line-clamp-2 text-center text-sm font-semibold tracking-tight sm:text-base"
				style={{ color: weaponColor(candidate.color) }}
			>
				{candidate.name}
			</h3>

			<SocialLinks links={candidate.social_links} />

			<Button
				aria-pressed={selected}
				className="mt-auto w-full gap-1.5 py-1.5 text-xs sm:text-sm"
				disabled={disabled}
				onClick={onVote}
				size="sm"
				variant={selected ? 'primary' : 'secondary'}
			>
				{selected ? (
					<>
						<Icon className="text-xs" icon="lucide:check" />
						{t('alreadyVoted')}
					</>
				) : (
					t('vote')
				)}
			</Button>
		</article>
	)
}
