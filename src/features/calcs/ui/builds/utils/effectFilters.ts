import type { ComboboxOption } from '@/components/app-ui/combobox'
import type { Item, Locale } from '@/entities/items'
import { collectListElements, messageToString } from '@/utils/itemUtils'
import { HIDDEN_STAT_KEYS } from '../model/components/hooks/itemStatsUtils'
import { isDebuffColor } from './artCalculations'

export type EffectFilterMap = {
	posSet: Set<string>
	negSet: Set<string>
}

type ColoredStat = { color: string; displayName: string; magnitude: number }

function getStatMagnitude(el: unknown): number {
	const stat = el as {
		type: string
		value?: number | number[] | number[][]
		max?: number
	}
	// Compare ranges at 100% quality and variants at the base upgrade level.
	const raw = stat.type === 'range' ? stat.max : stat.value
	const first = Array.isArray(raw) ? raw[0] : raw
	const value = Array.isArray(first) ? first[1] : first
	return typeof value === 'number' && Number.isFinite(value)
		? Math.abs(value)
		: 0
}

function getElementKey(el: unknown): string | null {
	const name = (el as { name?: { type?: string; key?: string } })?.name
	if (name && name.type === 'translation' && name.key) return name.key
	return null
}

function isStatElement(el: unknown): boolean {
	const type = (el as { type?: string })?.type
	return type === 'numeric' || type === 'range' || type === 'numericVariants'
}

const effectsStatsCache = new WeakMap<
	Item,
	Map<Locale, Record<string, ColoredStat>>
>()

export function getEffectsStats(
	item: Item,
	locale: Locale
): Record<string, ColoredStat> {
	let byLocale = effectsStatsCache.get(item)
	if (byLocale) {
		const cached = byLocale.get(locale)
		if (cached) return cached
	} else {
		byLocale = new Map()
		effectsStatsCache.set(item, byLocale)
	}

	const result: Record<string, ColoredStat> = {}

	for (const el of collectListElements(item.infoBlocks)) {
		if (!el || !isStatElement(el)) continue

		const key = getElementKey(el)
		if (!key) continue
		if (HIDDEN_STAT_KEYS.has(key)) continue

		if (!(key in result)) {
			const colorRaw = (el as { formatted?: { valueColor?: string } })
				?.formatted?.valueColor
			const color = colorRaw ? String(colorRaw).replace(/^#/, '') : ''

			let displayName = key
			try {
				const name = (el as { name?: unknown })?.name
				const s = messageToString(name as never, locale)
				if (s && s.trim().length > 0) displayName = s
			} catch {
				// ignore
			}

			result[key] = {
				color,
				displayName,
				magnitude: getStatMagnitude(el),
			}
		}
	}

	byLocale.set(locale, result)
	return result
}

function buildEffectsMap(
	items: Item[],
	locale: Locale
): Map<string, Record<string, ColoredStat>> {
	const map = new Map<string, Record<string, ColoredStat>>()
	for (const item of items) {
		map.set(item.id, getEffectsStats(item, locale))
	}
	return map
}

export function buildEffectFilterMap(
	items: Item[],
	locale: Locale
): EffectFilterMap {
	const posSet = new Set<string>()
	const negSet = new Set<string>()

	for (const effects of buildEffectsMap(items, locale).values()) {
		for (const [key, val] of Object.entries(effects)) {
			if (isDebuffColor(val.color)) {
				negSet.add(key)
			} else {
				posSet.add(key)
			}
		}
	}

	return { posSet, negSet }
}

export function buildEffectOptions(
	items: Item[],
	locale: Locale
): ComboboxOption[] {
	const effectsMap = buildEffectsMap(items, locale)
	const posSet = new Set<string>()
	const negSet = new Set<string>()

	for (const effects of effectsMap.values()) {
		for (const [key, val] of Object.entries(effects)) {
			if (isDebuffColor(val.color)) {
				negSet.add(key)
			} else {
				posSet.add(key)
			}
		}
	}

	const posLabels = new Map<string, string>()
	const negLabels = new Map<string, string>()

	for (const effects of effectsMap.values()) {
		for (const [key, val] of Object.entries(effects)) {
			if (negSet.has(key)) {
				negLabels.set(key, val.displayName)
			} else if (posSet.has(key)) {
				posLabels.set(key, val.displayName)
			}
		}
	}

	return [
		...Array.from(posLabels.entries()).map(([value, label]) => ({
			value,
			label,
		})),
		...Array.from(negLabels.entries()).map(([value, label]) => ({
			value,
			label,
		})),
	].sort((a, b) => b.label.localeCompare(a.label))
}

export function filterItemsByEffects(
	items: Item[],
	locale: Locale,
	positiveStats: string[],
	negativeStats: string[]
): Item[] {
	if (positiveStats.length === 0 && negativeStats.length === 0) return items

	const effectsMap = buildEffectsMap(items, locale)

	const filtered = items.filter((item) => {
		const effects = effectsMap.get(item.id)

		if (positiveStats.length > 0) {
			const hasPositive = positiveStats.every(
				(key) =>
					effects &&
					key in effects &&
					!isDebuffColor(effects[key].color)
			)
			if (!hasPositive) return false
		}

		if (negativeStats.length > 0) {
			const hasNegative = negativeStats.every(
				(key) =>
					effects &&
					key in effects &&
					isDebuffColor(effects[key].color)
			)
			if (!hasNegative) return false
		}

		return true
	})

	return filtered.sort((a, b) => {
		const aStats = effectsMap.get(a.id)!
		const bStats = effectsMap.get(b.id)!
		// Selected buffs take priority; subsequent effects break ties.
		for (const key of positiveStats) {
			const delta = bStats[key].magnitude - aStats[key].magnitude
			if (delta) return delta
		}
		for (const key of negativeStats) {
			const delta = aStats[key].magnitude - bStats[key].magnitude
			if (delta) return delta
		}
		return 0
	})
}

export function buildPositiveNegativeOptions(
	items: Item[],
	locale: Locale
): { positiveOptions: ComboboxOption[]; negativeOptions: ComboboxOption[] } {
	const posMap = new Map<string, string>()
	const negMap = new Map<string, string>()

	for (const effects of buildEffectsMap(items, locale).values()) {
		for (const [key, val] of Object.entries(effects)) {
			if (isDebuffColor(val.color)) {
				negMap.set(key, val.displayName)
			} else {
				posMap.set(key, val.displayName)
			}
		}
	}

	return {
		positiveOptions: Array.from(posMap.entries())
			.map(([value, label]) => ({ value, label }))
			.sort((a, b) => b.label.localeCompare(a.label)),
		negativeOptions: Array.from(negMap.entries())
			.map(([value, label]) => ({ value, label }))
			.sort((a, b) => b.label.localeCompare(a.label)),
	}
}
