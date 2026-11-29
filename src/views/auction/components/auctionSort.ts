import type { ModuleRarity } from '@/types/module.type'
import type { ArtifactAdditional } from '@/utils/artUtils'
import { calcArtifactPercent } from '@/utils/artUtils'
import {
	calcModulePct,
	getRarityByQuality,
	getRarityIndex,
} from '@/views/calcs/modules/utils/moduleCalc'

export type AuctionSortKey =
	| 'default'
	| 'price'
	| 'rarity'
	| 'newest'
	| `module:${string}`

export type AuctionSortDirection = 'asc' | 'desc'

export const RARITY_ORDER: ModuleRarity[] = [
	'common',
	'uncommon',
	'special',
	'rare',
	'exclusive',
	'legendary',
	'unique',
]

export interface SortableLot {
	additional?: ArtifactAdditional
	startPrice?: number
	currentPrice?: number
	buyoutPrice?: number
	price?: number
	startTime?: Date | string
	time?: Date | string
}

export interface LotRangeFilter {
	min?: number
	max?: number
}

export interface LotFilters {
	price: LotRangeFilter
	percent: LotRangeFilter
	selectedModules?: Set<string>
	selectedRarities?: Set<ModuleRarity>
}

function positivePrice(value?: number): number | null {
	return typeof value === 'number' && value > 0 ? value : null
}

export function getLotPrice(lot: SortableLot): number {
	if (typeof lot.price === 'number') return lot.price
	return (
		positivePrice(lot.currentPrice) ??
		positivePrice(lot.startPrice) ??
		positivePrice(lot.buyoutPrice) ??
		0
	)
}

export function getLotDate(lot: SortableLot): number {
	const value = lot.startTime ?? lot.time
	if (!value) return 0
	const time = new Date(value).getTime()
	return Number.isFinite(time) ? time : 0
}

export function getLotRarityRank(additional?: ArtifactAdditional): number {
	if (!additional) return 0

	const attributes = additional.attributes ?? []
	if (attributes.length > 0) {
		const maxPct = Math.max(...attributes.map((a) => calcModulePct(a)))
		return getRarityIndex(getRarityByQuality(maxPct))
	}

	if (additional.qlt != null) {
		return additional.qlt + 1
	}

	return 0
}

export function getLotRarityName(
	additional?: ArtifactAdditional
): ModuleRarity | null {
	const rank = getLotRarityRank(additional)
	if (rank === 0) return null
	return RARITY_ORDER[rank - 1] ?? null
}

export function getLotModulePercent(
	additional: ArtifactAdditional | undefined,
	definitionId: string
): number | null {
	if (!additional) return null

	const attr = (additional.attributes ?? []).find(
		(a) => a.definitionId === definitionId
	)
	if (!attr) return null

	return calcModulePct(attr)
}

export function getBestSelectedPercent(
	additional: ArtifactAdditional | undefined,
	selected: Set<string>
): number | null {
	if (!additional) return null

	let best: number | null = null
	for (const attr of additional.attributes ?? []) {
		if (!selected.has(attr.definitionId)) continue
		const pct = calcModulePct(attr)
		if (best === null || pct > best) best = pct
	}

	return best
}

export function getLotPercent(
	lot: SortableLot,
	selectedModules?: Set<string>
): number | null {
	if (!lot.additional) return null

	const attributes = lot.additional.attributes ?? []
	if (attributes.length > 0) {
		if (selectedModules?.size) {
			return getBestSelectedPercent(lot.additional, selectedModules)
		}
		return Math.max(...attributes.map((a) => calcModulePct(a)))
	}

	if (lot.additional.qlt != null) {
		return calcArtifactPercent(lot.additional)
	}

	return null
}

function matchesSelectedModules(
	lot: SortableLot,
	selectedModules?: Set<string>
): boolean {
	if (!selectedModules?.size) return true
	const attributes = lot.additional?.attributes ?? []
	return attributes.some((a) => selectedModules.has(a.definitionId))
}

function matchesSelectedRarities(
	lot: SortableLot,
	selectedRarities?: Set<string>
): boolean {
	if (!selectedRarities?.size) return true
	const rarity = getLotRarityName(lot.additional)
	return !!rarity && selectedRarities.has(rarity)
}

function matchesPriceRange(
	lotPrice: number,
	price: LotFilters['price']
): boolean {
	if (price.min != null && lotPrice < price.min) return false
	if (price.max != null && lotPrice > price.max) return false
	return true
}

function matchesPercentRange(
	lotPercent: number | null,
	percent: LotFilters['percent']
): boolean {
	if (
		percent.min != null &&
		(lotPercent === null || lotPercent < percent.min)
	)
		return false
	if (
		percent.max != null &&
		(lotPercent === null || lotPercent > percent.max)
	)
		return false
	return true
}

export function filterLots<T extends SortableLot>(
	lots: T[],
	filters: LotFilters
): T[] {
	const { price, percent, selectedModules, selectedRarities } = filters

	return lots.filter(
		(lot) =>
			matchesSelectedModules(lot, selectedModules) &&
			matchesSelectedRarities(lot, selectedRarities) &&
			matchesPriceRange(getLotPrice(lot), price) &&
			matchesPercentRange(getLotPercent(lot, selectedModules), percent)
	)
}

function compareNullable(
	a: number | null,
	b: number | null,
	direction: AuctionSortDirection
): number {
	if (a === null && b === null) return 0
	if (a === null) return 1
	if (b === null) return -1
	return direction === 'asc' ? a - b : b - a
}

export function sortLots<T extends SortableLot>(
	lots: T[],
	key: AuctionSortKey,
	selectedModules?: Set<string>,
	direction: AuctionSortDirection = 'desc'
): T[] {
	if (key === 'price') {
		return [...lots].sort((a, b) =>
			direction === 'asc'
				? getLotPrice(a) - getLotPrice(b)
				: getLotPrice(b) - getLotPrice(a)
		)
	}

	if (key === 'rarity') {
		return [...lots].sort((a, b) =>
			direction === 'asc'
				? getLotRarityRank(a.additional) -
					getLotRarityRank(b.additional)
				: getLotRarityRank(b.additional) -
					getLotRarityRank(a.additional)
		)
	}

	if (key === 'newest') {
		return [...lots].sort((a, b) =>
			direction === 'asc'
				? getLotDate(a) - getLotDate(b)
				: getLotDate(b) - getLotDate(a)
		)
	}

	if (key.startsWith('module:')) {
		const definitionId = key.slice('module:'.length)
		return [...lots].sort((a, b) =>
			compareNullable(
				getLotModulePercent(a.additional, definitionId),
				getLotModulePercent(b.additional, definitionId),
				direction
			)
		)
	}

	if (selectedModules?.size) {
		return [...lots].sort((a, b) =>
			compareNullable(
				getBestSelectedPercent(a.additional, selectedModules),
				getBestSelectedPercent(b.additional, selectedModules),
				direction
			)
		)
	}

	return direction === 'asc' ? [...lots].reverse() : lots
}
