import type { Locale } from '@/entities/items'
import type { ItemListing } from '@/types/api.type'

export const CATEGORY_ORDER = [
	'weapon',
	'armor',
	'artefact',
	'attachment',
	'device',
	'containers',
	'supply',
	'other',
	'backpacks',
	'weapon_modules',
	'bullet',
	'grenade',
	'medicine',
] as const

export const GROUPED_CATEGORIES = new Set(['misc', 'custom', 'other'])

export const CATEGORY_ICONS: Record<string, string> = {
	weapon: 'lucide:crosshair',
	armor: 'lucide:shield',
	attachment: 'lucide:puzzle',
	artefact: 'lucide:gem',
	supply: 'lucide:flask-conical',
	bullet: 'lucide:target',
	grenade: 'lucide:bomb',
	containers: 'lucide:box',
	backpacks: 'lucide:backpack',
	weapon_modules: 'lucide:cog',
	medicine: 'lucide:pill',
	device: 'lucide:cpu',
	other: 'lucide:package',
}

export const CATEGORY_FALLBACK_LABELS: Record<string, string> = {
	weapon: 'Оружие',
	armor: 'Броня',
	attachment: 'Обвесы',
	artefact: 'Артефакты',
	supply: 'Расходуемые предметы',
	bullet: 'Патроны',
	grenade: 'Гранаты',
	containers: 'Контейнеры',
	backpacks: 'Рюкзаки',
	weapon_modules: 'Модули на оружие',
	medicine: 'Медицина',
	device: 'Устройства',
	other: 'Другое',
}

export function itemName(item: ItemListing, locale: Locale): string {
	return (
		item.name?.[locale] ??
		item.data
			.replace(/\.json$/, '')
			.split('/')
			.pop() ??
		'—'
	)
}

export function itemCategory(item: ItemListing): string {
	const parts = item.data
		.replace(/\.json$/, '')
		.split('/')
		.filter(Boolean)
	const itemsIndex = parts.indexOf('items')
	const key = (itemsIndex >= 0 ? parts[itemsIndex + 1] : parts[0]) ?? 'other'
	return GROUPED_CATEGORIES.has(key) ? 'other' : key
}

export function itemHref(item: ItemListing): string {
	const path = item.data.replace(/\.json$/, '')
	return path.startsWith('/') ? path : `/${path}`
}
