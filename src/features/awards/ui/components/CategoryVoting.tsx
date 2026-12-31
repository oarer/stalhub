'use client'

import { Icon } from '@iconify/react'
import { motion } from 'motion/react'
import { useTranslations } from 'next-intl'
import type { Ref } from 'react'
import type {
	AwardCampaignStatus,
	AwardCategory,
	AwardNominee,
	AwardResults,
} from '@/types/awards.type'
import { CategoryNominateClan } from './CategoryNominateClan'
import { CategoryNominees } from './CategoryNominees'
import { CategoryPlayers } from './CategoryPlayers'
import { CategoryResults } from './CategoryResults'
import { CategorySuggestNominee } from './CategorySuggestNominee'
import { CategorySuggestWeapon } from './CategorySuggestWeapon'
import { CategoryVotingHeader } from './CategoryVotingHeader'

export function CategoryVoting({
	category,
	status,
	published,
	campaignCanVote,
	reason,
	results,
	resultsPending,
	resultsError,
	panelRef,
	onVote,
	onPlayerVote,
	onShare,
}: {
	category: AwardCategory
	status: AwardCampaignStatus
	published: boolean
	campaignCanVote: boolean
	reason: string
	results: AwardResults | undefined
	resultsPending: boolean
	resultsError: boolean
	panelRef?: Ref<HTMLDivElement>
	onVote: (nominee: AwardNominee) => void
	onPlayerVote: (playerName: string) => void
	onShare: () => void
}) {
	const t = useTranslations('awards')
	const voting = status === 'voting'
	const canSuggestWeapon =
		voting && campaignCanVote && category.kind === 'weapon'
	const canNominateClan =
		voting && campaignCanVote && category.kind === 'clan'
	const canSuggestNominee =
		voting &&
		campaignCanVote &&
		Boolean(category.allow_suggestions) &&
		category.kind !== 'clan' &&
		category.kind !== 'player' &&
		category.kind !== 'weapon'
	const categoryResult = results?.categories.find(
		(item) => item.id === category.id
	)
	const hasWinner = Boolean(
		categoryResult &&
			(categoryResult.winner_ids.length > 0 ||
				categoryResult.nominees.some((item) => item.place === 1))
	)

	return (
		<motion.div
			animate={{ opacity: 1, y: 0 }}
			className="relative flex w-full scroll-mt-28 flex-col gap-4"
			initial={{ opacity: 0, y: 16 }}
			key={category.id}
			ref={panelRef}
			transition={{ duration: 0.4 }}
		>
			<CategoryVotingHeader
				category={category}
				hasWinner={hasWinner}
				onShare={onShare}
				published={published}
				status={status}
			/>

			{!published && (
				<>
					{canNominateClan && (
						<CategoryNominateClan categoryId={category.id} />
					)}
					{canSuggestWeapon && (
						<CategorySuggestWeapon categoryId={category.id} />
					)}
					{canSuggestNominee && (
						<CategorySuggestNominee categoryId={category.id} />
					)}
				</>
			)}

			{!published && reason && (
				<p className="text-warning text-sm">{reason}</p>
			)}

			{published ? (
				resultsError ? (
					<p className="text-muted-foreground border-border/70 rounded-3xl border p-6 text-center">
						{t('loadError')}
					</p>
				) : results ? (
					<CategoryResults
						results={categoryResult}
						votedNomineeId={category.my_vote_nominee_id}
					/>
				) : resultsPending ? (
					<div className="text-muted-foreground flex items-center gap-3">
						<Icon
							className="text-primary animate-spin text-xl"
							icon="lucide:loader-circle"
						/>
						{t('loading')}
					</div>
				) : null
			) : category.kind === 'player' ? (
				<CategoryPlayers
					canVote={campaignCanVote}
					category={category}
					onVote={onPlayerVote}
				/>
			) : (
				<CategoryNominees
					canVote={campaignCanVote}
					category={category}
					onVote={onVote}
				/>
			)}
		</motion.div>
	)
}
