'use client'

import { Icon } from '@iconify/react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/Button'
import { CLink } from '@/components/ui/Link'
import { cn } from '@/lib/cn'
import { resolveImageUrl } from '@/lib/imageUrl'
import { allianceColors } from '@/types/player.type'
import { UnoFaction } from '@/views/uno/components/UnoFaction'
import { normalizeUnoFaction } from '@/views/uno/utils/uno.utils'

interface AwardPlayerCardProps {
	name: string
	avatarUrl?: string | null
	alliance?: string | null
	region?: string | null
	selected?: boolean
	disabled?: boolean
	onVote: () => void
	compact?: boolean
	showVote?: boolean
}

export function AwardPlayerCard({
	name,
	avatarUrl,
	alliance,
	region,
	selected = false,
	disabled = false,
	onVote,
	compact = false,
	showVote = true,
}: AwardPlayerCardProps) {
	const t = useTranslations()
	const ta = useTranslations('awards')
	const faction = normalizeUnoFaction(alliance)
	const factionColor = faction ? allianceColors[faction] : undefined
	const avatar = resolveImageUrl(avatarUrl)
	const profileHref =
		region && name ? `/player/${region}/${encodeURIComponent(name)}` : null

	return (
		<article
			className={cn(
				'group flex h-full flex-col',
				compact ? 'gap-1.5' : 'gap-2'
			)}
		>
			<div className="bg-muted relative aspect-square overflow-hidden rounded-lg transition-transform duration-300 group-hover:scale-[1.02]">
				{avatar ? (
					<Image
						alt={name}
						className="object-cover"
						fill
						sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 25vw"
						src={avatar}
					/>
				) : (
					<div className="from-primary/25 via-card to-primary/10 flex h-full items-center justify-center bg-linear-to-br">
						{faction ? (
							<UnoFaction
								faction={faction}
								showLabel={false}
								size={56}
							/>
						) : (
							<Icon
								className="text-primary/70 text-4xl"
								icon="lucide:user-round"
							/>
						)}
					</div>
				)}

				{profileHref && (
					<CLink
						aria-label={ta('player.openProfile')}
						className="bg-background/70 absolute top-2 right-2 size-8 justify-center p-2 backdrop-blur"
						href={profileHref}
						size="sm"
						variant="secondary"
					>
						<Icon
							className="text-base"
							icon="lucide:external-link"
						/>
					</CLink>
				)}
			</div>

			<h3
				className="line-clamp-2 text-center text-sm font-semibold tracking-tight sm:text-base"
				style={{ color: factionColor }}
			>
				{name}
			</h3>

			{region && (
				<div className="text-muted-foreground flex flex-wrap items-center justify-center gap-1.5 text-xs">
					{region && <span>{region}</span>}
				</div>
			)}

			{showVote && (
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
							{ta('alreadyVoted')}
						</>
					) : (
						ta('vote')
					)}
				</Button>
			)}
		</article>
	)
}
