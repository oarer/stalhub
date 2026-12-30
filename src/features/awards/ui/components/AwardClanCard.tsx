'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui'
import { Card } from '@/components/ui'
import { normalizeUnoFaction } from '@/features/uno'
import { cn } from '@/shared/lib/cn'
import type { AwardNominee } from '@/types/awards.type'
import { allianceColors } from '@/types/player.type'
import { SocialLinks } from './SocialLinks'

interface AwardClanCardProps {
	nominee: AwardNominee
	selected: boolean
	onVote: (nominee: AwardNominee) => void
	disabled?: boolean
}

export function AwardClanCard({
	nominee,
	selected,
	onVote,
	disabled = false,
}: AwardClanCardProps) {
	const t = useTranslations('awards')
	const faction = normalizeUnoFaction(nominee.clan_faction)
	const factionColor = faction ? allianceColors[faction] : undefined

	return (
		<Card.Root
			className={cn(
				'flex h-full flex-col gap-2 p-3 text-sm',
				selected && 'border-primary bg-primary/10'
			)}
		>
			<p className={cn('flex items-center gap-1', factionColor)}>
				{nominee.clan_tag && <span>[{nominee.clan_tag}]</span>}
				<span>
					{nominee.clan_name ?? nominee.name}
				</span>
			</p>
			{typeof nominee.clan_member_count === 'number' && (
				<div className="text-muted-foreground flex items-center gap-1 text-xs">
					<Icon icon="lucide:users" />
					<span>{nominee.clan_member_count}</span>
				</div>
			)}
			{nominee.description && (
				<p className="text-muted-foreground line-clamp-2 text-xs">
					{nominee.description}
				</p>
			)}
			<SocialLinks
				className="justify-start"
				links={nominee.social_links}
			/>
			<Button
				className="mt-auto h-8 w-full gap-1.5 text-xs sm:text-sm"
				disabled={disabled}
				onClick={() => onVote(nominee)}
				size="sm"
				variant={selected ? 'secondary' : 'primary'}
			>
				<Icon icon={selected ? 'lucide:check' : 'lucide:vote'} />
				{selected ? t('alreadyVoted') : t('vote')}
			</Button>
		</Card.Root>
	)
}

export default AwardClanCard
