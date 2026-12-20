'use client'

import { motion } from 'motion/react'
import { useLocale, useTranslations } from 'next-intl'
import { cn } from '@/shared/lib/cn'
import type { AwardResults, AwardResultsCategory } from '@/types/awards.type'
import {
	categoryVoteDisplay,
	getCategoryWinners,
	sumWinnerVotes,
} from '../utils/award-results'
import { awardVoteText } from '../utils/award-vote-display'
import { nomineeName } from '../utils/results-presentation'
import { AwardHighlightCard } from './AwardResultCards'

export default function ResultsShowcase({
	results,
	activeSlug,
	onSelect,
	votedCategoryIds,
}: {
	results: AwardResults
	activeSlug: string
	onSelect: (slug: string) => void
	votedCategoryIds?: string[]
}) {
	const t = useTranslations('awards')
	const locale = useLocale()
	const voted = new Set(votedCategoryIds ?? [])
	const featured = results.categories.slice(0, 4)
	const rest = results.categories.slice(4)
	const votesText = (category: AwardResultsCategory) =>
		awardVoteText(
			sumWinnerVotes(getCategoryWinners(category)),
			categoryVoteDisplay(category),
			(count) => t('results.votes', { count }),
			locale
		)

	return (
		<div className="flex flex-col gap-5">
			<div className="grid w-full gap-4 sm:grid-cols-2 lg:grid-cols-4">
				{featured.map((category, index) => {
					const winners = getCategoryWinners(category)
					const winner = winners[0]
					const name =
						winners.length > 1
							? t('results.tie')
							: winners.length === 1
								? nomineeName(winners[0])
								: t('results.noWinner')

					return (
						<motion.div
							animate={{ opacity: 1, y: 0 }}
							className="h-full w-full"
							initial={{ opacity: 0, y: 18 }}
							key={category.id}
							transition={{
								duration: 0.45,
								delay: index * 0.06,
							}}
						>
							<AwardHighlightCard
								avatarUrl={
									winner?.avatar_url ?? category.image_url
								}
								badge={
									winners.length > 1
										? t('results.tie')
										: winners.length > 0
											? t('results.winner')
											: t('results.title')
								}
								className={cn(
									activeSlug === category.slug
										? 'from-primary/25'
										: undefined,
									'cursor-pointer'
								)}
								color={winner?.color}
								faction={
									category.kind === 'clan'
										? winner?.clan_faction
										: category.kind === 'player'
											? winner?.player_alliance
											: null
								}
								name={name}
								onClick={() => onSelect(category.slug)}
								title={category.title}
								voted={voted.has(category.id)}
								votesText={votesText(category)}
							/>
						</motion.div>
					)
				})}
			</div>

			{rest.length > 0 && (
				<div className="border-border/70 mt-2 border-t pt-6">
					<p className="text-muted-foreground mb-4 text-xs font-semibold tracking-[0.2em] uppercase">
						{t('otherCategories')}
					</p>
					<div className="flex w-full flex-wrap justify-center gap-3">
						{rest.map((category, index) => (
							<CompactCategory
								category={category}
								index={index}
								key={category.id}
								onSelect={onSelect}
								voted={voted.has(category.id)}
								votesText={votesText(category)}
							/>
						))}
					</div>
				</div>
			)}
		</div>
	)
}

function CompactCategory({
	category,
	index,
	onSelect,
	voted,
	votesText,
}: {
	category: AwardResultsCategory
	index: number
	onSelect: (slug: string) => void
	voted: boolean
	votesText: string | null
}) {
	const t = useTranslations('awards')
	const winners = getCategoryWinners(category)
	const winner = winners[0]
	const name =
		winners.length > 1
			? t('results.tie')
			: winners.length === 1
				? nomineeName(winners[0])
				: t('results.noWinner')

	return (
		<motion.div
			animate={{ opacity: 1, y: 0 }}
			className="h-full min-w-0 grow-0 basis-[calc(50%_-_0.375rem)] sm:basis-[calc(33.333%_-_0.5rem)] lg:basis-[calc(16.666%_-_0.625rem)]"
			initial={{ opacity: 0, y: 12 }}
			transition={{ duration: 0.35, delay: 0.15 + index * 0.04 }}
		>
			<AwardHighlightCard
				avatarUrl={winner?.avatar_url ?? category.image_url}
				badge={
					winners.length > 1
						? t('results.tie')
						: winners.length > 0
							? t('results.winner')
							: t('results.title')
				}
				className="cursor-pointer"
				color={winner?.color}
				faction={
					category.kind === 'clan'
						? winner?.clan_faction
						: category.kind === 'player'
							? winner?.player_alliance
							: null
				}
				name={name}
				onClick={() => onSelect(category.slug)}
				size="compact"
				title={category.title}
				voted={voted}
				votesText={votesText}
			/>
		</motion.div>
	)
}
