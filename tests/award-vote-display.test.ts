import { expect, test } from 'bun:test'
import {
	awardVoteDisplay,
	awardVoteText,
} from '@/features/awards/ui/utils/award-vote-display'
import type { AwardResultsNominee } from '@/types/awards.type'

const nominees = (...counts: number[]): AwardResultsNominee[] =>
	counts.map((votes_count, index) => ({
		id: String(index),
		name: String(index),
		place: index + 1,
		votes_count,
	}))
const count = (votes: number) => `${votes} votes`

test('one nominee below 100 switches the whole category to shares', () => {
	const display = awardVoteDisplay({ nominees: nominees(100, 99, 0) })
	expect(display.mode).toBe('share')
	expect(awardVoteText(100, display, count, 'en')).toBe('50.3%')
	expect(awardVoteText(99, display, count, 'en')).toBe('49.7%')
	expect(awardVoteText(0, display, count, 'en')).toBe('0%')
})

test('exactly 100 votes does not switch the category to shares', () => {
	const display = awardVoteDisplay({ nominees: nominees(255, 100) })
	expect(display.mode).toBe('absolute')
	expect(awardVoteText(100, display, count, 'en')).toBe('100 votes')
})

test('zero votes, no results and a supplied full category total differ', () => {
	const empty = awardVoteDisplay({ nominees: [] })
	const zero = awardVoteDisplay({ nominees: nominees(0, 0) })
	const partial = awardVoteDisplay({
		nominees: nominees(70),
		total_votes: 200,
	})
	expect(awardVoteText(0, empty, count, 'en')).toBeNull()
	expect(awardVoteText(0, zero, count, 'en')).toBe('0%')
	expect(awardVoteText(70, partial, count, 'en')).toBe('35%')
})
