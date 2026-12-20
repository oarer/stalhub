'use client'

import { Icon } from '@iconify/react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/app-ui/button'
import { CLink } from '@/components/ui'
import { cn } from '@/shared/lib/cn'
import { resolveImageUrl } from '@/lib/imageUrl'
import type { AwardNominee } from '@/types/awards.type'
import { SocialLinks } from './SocialLinks'

interface UpdateCardProps {
	candidate: AwardNominee
	onVote: () => void
	selected: boolean
	disabled?: boolean
}

export function UpdateCard({
	candidate,
	onVote,
	selected,
	disabled = false,
}: UpdateCardProps) {
	const t = useTranslations('awards')
	const avatar = resolveImageUrl(candidate.avatar_url)

	return (
		<article
			className={cn(
				'bg-card ring-primary/20 grid overflow-hidden rounded-2xl shadow-lg ring-2 transition-all duration-300 md:grid-cols-[minmax(0,220px)_1fr]',
				selected && 'bg-primary/10 ring-primary'
			)}
		>
			<div className="bg-muted relative aspect-16/10 overflow-hidden md:aspect-auto md:min-h-44">
				{avatar ? (
					<Image
						alt={candidate.name}
						className="object-cover"
						fill
						sizes="(max-width: 768px) 100vw, 220px"
						src={avatar}
					/>
				) : (
					<div className="bg-primary/10 flex h-full min-h-44 items-center justify-center">
						<Icon
							className="text-primary text-4xl"
							icon="lucide:package-open"
						/>
					</div>
				)}
				<div className="from-card/70 absolute inset-0 bg-linear-to-t via-transparent to-transparent md:bg-linear-to-r" />
				<span className="bg-background/80 absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium backdrop-blur">
					<Icon
						className="text-primary text-sm"
						icon="lucide:package-open"
					/>
					{t('kind.updates')}
				</span>
			</div>

			<div className="flex flex-col gap-2 p-4">
				<div className="flex flex-wrap items-center gap-2">
					{candidate.date && (
						<span className="text-muted-foreground inline-flex items-center gap-1 text-xs font-medium">
							<Icon className="text-sm" icon="lucide:calendar" />
							{candidate.date}
						</span>
					)}
					{selected && (
						<span className="bg-primary text-primary-foreground inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold">
							<Icon className="text-sm" icon="lucide:check" />
							{t('alreadyVoted')}
						</span>
					)}
				</div>

				<h3 className="text-lg font-semibold tracking-tight">
					{candidate.name}
				</h3>
				<p className="text-muted-foreground line-clamp-3 max-w-2xl text-xs">
					{candidate.description}
				</p>

				<SocialLinks
					className="justify-start"
					links={candidate.social_links}
				/>

				<div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
					{candidate.patch_url && (
						<CLink
							className="h-8 gap-1.5 text-xs"
							externalIcon={false}
							href={candidate.patch_url}
							size="sm"
							variant="outline"
						>
							<Icon className="text-sm" icon="lucide:file-text" />
							Патчноут
						</CLink>
					)}
					<Button
						aria-pressed={selected}
						className="h-8 gap-1.5 text-xs"
						disabled={disabled}
						onClick={onVote}
						size="sm"
						variant={selected ? 'primary' : 'bordered'}
					>
						<Icon
							className="text-sm"
							icon={selected ? 'lucide:check' : 'lucide:vote'}
						/>
						{selected ? t('alreadyVoted') : t('vote')}
					</Button>
				</div>
			</div>
		</article>
	)
}
