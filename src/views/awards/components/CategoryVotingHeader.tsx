'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { mtsExtended } from '@/app/fonts'
import { Button } from '@/components/ui/Button'
import type { AwardCampaignStatus, AwardCategory } from '@/types/awards.type'

export function CategoryVotingHeader({
	category,
	status,
	published,
	onNominate,
	onSuggest,
	onShare,
}: {
	category: AwardCategory
	status: AwardCampaignStatus
	published: boolean
	hasWinner: boolean
	onNominate: () => void
	onSuggest: () => void
	onShare: () => void
}) {
	const t = useTranslations()
	const selected = category.my_vote_nominee_id

	return (
		<div className="border-border/50 flex flex-col gap-4 border-b pb-2 md:flex-row md:items-center">
			<div className="flex flex-1 flex-col gap-1">
				<span className="text-primary text-xs font-semibold tracking-[0.2em] uppercase">
					{published
						? t('awards.results.resultsTagline')
						: t(`awards.voteForKind.${category.kind}`)}
				</span>
				<h2
					className={`${mtsExtended.className} text-2xl font-semibold tracking-tight`}
				>
					{category.title}
				</h2>
				<p className="text-muted-foreground text-sm">
					{category.description}
				</p>
			</div>
			<div className="flex flex-wrap items-center gap-2">
				{category.kind === 'clan' && status === 'voting' && (
					<Button onClick={onNominate}>
						{t('awards.nominateClan.title')}
					</Button>
				)}
				{category.kind === 'weapon' && status === 'voting' && (
					<Button onClick={onSuggest}>
						{t('awards.suggestWeapon.title')}
					</Button>
				)}
				{category.kind !== 'clan' &&
					category.kind !== 'player' &&
					category.kind !== 'weapon' &&
					category.allow_suggestions &&
					status === 'voting' && (
						<Button onClick={onSuggest}>
							{t('awards.suggestNominee.title')}
						</Button>
					)}
				{(status === 'voting' || status === 'published') && (
					<Button
						className="gap-2"
						onClick={onShare}
						variant="secondary"
					>
						<Icon icon="lucide:image-down" />
						{t('awards.sharePng')}
					</Button>
				)}
			</div>
		</div>
	)
}
