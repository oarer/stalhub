'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import type { AwardNominee } from '@/types/awards.type'
import { type AwardMedia, youtubeThumbnail } from '../utils/media-embed'
import { SocialLinks } from './SocialLinks'

interface MediaNomineeCardProps {
	candidate: AwardNominee
	media: AwardMedia
	onVote: () => void
	selected: boolean
	disabled?: boolean
}

export function MediaNomineeCard({
	candidate,
	media,
	onVote,
	selected,
	disabled = false,
}: MediaNomineeCardProps) {
	const t = useTranslations('awards')
	const [parent, setParent] = useState<string | null>(null)
	const [playing, setPlaying] = useState(false)

	useEffect(() => {
		setParent(window.location.hostname)
	}, [])

	return (
		<article
			className={cn(
				'flex h-full flex-col gap-2 rounded-2xl border p-2 transition-colors',
				selected
					? 'border-primary bg-primary/10'
					: 'border-border bg-card/60'
			)}
		>
			<div className="bg-muted relative aspect-video w-full overflow-hidden rounded-xl">
				{media.kind === 'twitch' ? (
					parent ? (
						<iframe
							allowFullScreen
							className="absolute inset-0 size-full"
							height="100%"
							scrolling="no"
							src={`https://clips.twitch.tv/embed?clip=${encodeURIComponent(media.slug)}&parent=${encodeURIComponent(parent)}`}
							title={candidate.name}
							width="100%"
						/>
					) : (
						<div className="text-muted-foreground flex size-full items-center justify-center">
							<Icon
								className="animate-pulse text-3xl"
								icon="simple-icons:twitch"
							/>
						</div>
					)
				) : playing ? (
					<iframe
						allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
						allowFullScreen
						className="absolute inset-0 size-full"
						src={`https://www.youtube.com/embed/${encodeURIComponent(media.id)}?autoplay=1`}
						title={candidate.name}
					/>
				) : (
					<button
						className="group absolute inset-0 size-full"
						onClick={() => setPlaying(true)}
						type="button"
					>
						<img
							alt={candidate.name}
							className="size-full object-cover"
							loading="lazy"
							src={youtubeThumbnail(media.id, 'hqdefault')}
						/>
						<span className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors group-hover:bg-black/40">
							<span className="flex size-14 items-center justify-center rounded-full bg-white/90 text-black shadow-lg">
								<Icon
									className="ml-1 text-3xl"
									icon="simple-icons:youtube"
								/>
							</span>
						</span>
					</button>
				)}
			</div>

			<h3 className="line-clamp-2 text-center text-sm font-semibold tracking-tight sm:text-base">
				{candidate.name}
			</h3>

			{candidate.description && (
				<p className="text-muted-foreground line-clamp-2 text-center text-xs">
					{candidate.description}
				</p>
			)}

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
