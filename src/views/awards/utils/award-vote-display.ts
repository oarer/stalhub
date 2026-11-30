import type { AwardResultsCategory } from '@/types/awards.type'

export const AWARD_SHARE_VOTE_LIMIT = 100

export type AwardVoteMode = 'none' | 'absolute' | 'share'

export interface AwardVoteDisplay {
	mode: AwardVoteMode
	total: number
}

export const EMPTY_VOTE_DISPLAY: AwardVoteDisplay = { mode: 'none', total: 0 }

type VoteCategory = Pick<AwardResultsCategory, 'nominees'> & {
	total_votes?: number | null
}

function safeVotes(value: unknown): number {
	if (typeof value !== 'number' || !Number.isFinite(value) || value < 0)
		return 0
	return value
}

export function categoryVotesTotal(category: VoteCategory): number {
	if (typeof category.total_votes === 'number')
		return safeVotes(category.total_votes)

	return category.nominees.reduce(
		(sum, nominee) => sum + safeVotes(nominee.votes_count),
		0
	)
}

export function awardVoteDisplay(category: VoteCategory): AwardVoteDisplay {
	if (category.nominees.length === 0) return EMPTY_VOTE_DISPLAY

	const share = category.nominees.some(
		(nominee) => safeVotes(nominee.votes_count) < AWARD_SHARE_VOTE_LIMIT
	)

	return {
		mode: share ? 'share' : 'absolute',
		total: categoryVotesTotal(category),
	}
}

export function awardVoteSharePercent(votes: number, total: number): number {
	const safeVotesValue = safeVotes(votes)
	if (safeVotesValue === 0) return 0
	const safeTotal = safeVotes(total)
	if (safeTotal === 0) return 0
	return Math.min(100, (safeVotesValue / safeTotal) * 100)
}

export function formatAwardVoteShare(
	votes: number,
	total: number,
	locale?: string
): string {
	const percent = awardVoteSharePercent(votes, total)
	const formatted = new Intl.NumberFormat(locale, {
		maximumFractionDigits: 1,
	}).format(percent)
	return `${formatted}%`
}

export function awardVoteText(
	votes: number,
	display: AwardVoteDisplay,
	formatCount: (count: number) => string,
	locale?: string
): string | null {
	if (display.mode === 'none') return null
	if (display.mode === 'share')
		return formatAwardVoteShare(votes, display.total, locale)
	return formatCount(safeVotes(votes))
}
