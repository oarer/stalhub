import type { ArtQuality, Item } from '@/entities/items'
import type { SicknessKey } from './sickness.type'

export type ItemsParams = {
	type:
		| 'artefact'
		| 'armor'
		| 'containers'
		| 'consumables'
		| 'weapons'
		| 'grenades'
		| 'ammo'
		| 'plates'
}

export type ItemsResponse = Record<string, Item>

export type Art = {
	instance_id: string
	item_id: string
	percent: number
	potential: number
	selected_stats: (string | null)[]
	quality_class: ArtQuality
}

export type Armor = {
	id: string
	level: number
}

type Container = {
	id: string
	slots: (string | null)[]
}

export enum BoostCategory {
	LONG_TIME_MEDICINE = 'item.effects.effect_type.long_time_medicine',
	SHORT_TIME_MEDICINE = 'item.effects.effect_type.short_time_medicine',
	MOBILITY = 'item.effects.effect_type.mobility',
	ACCUMULATION = 'item.effects.effect_type.accumulation',
	HEALING = 'item.effects.effect_type.healing',
	PROTECTION = 'item.effects.effect_type.protection',
}

export const BoostButtons: Record<BoostCategory, string> = {
	[BoostCategory.LONG_TIME_MEDICINE]: 'lucide:heart-pulse',
	[BoostCategory.SHORT_TIME_MEDICINE]: 'lucide:pill',
	[BoostCategory.MOBILITY]: 'lucide:move',
	[BoostCategory.ACCUMULATION]: 'lucide:layers',
	[BoostCategory.HEALING]: 'lucide:sparkles',
	[BoostCategory.PROTECTION]: 'lucide:shield',
}

export const REACTION_KEYS: Record<
	'burn' | 'tear' | 'chemical_burn' | 'electroshock',
	string
> = {
	burn: 'stalker.artefact_properties.factor.reaction_to_burn',
	tear: 'stalker.artefact_properties.factor.reaction_to_tear',
	chemical_burn:
		'stalker.artefact_properties.factor.reaction_to_chemical_burn',
	electroshock: 'stalker.artefact_properties.factor.reaction_to_electroshock',
} as const

export type Build = {
	arts: Art[]
	boost: Record<BoostCategory, string | null>
	knife?: string | null
	grenade?: string | null
	armor: Armor | null
	container?: Container | null
	reaction?: (typeof REACTION_KEYS)[keyof typeof REACTION_KEYS] | null
	sickness?: Partial<Record<SicknessKey, number>>
}

export type BuildDefaults = {
	art: {
		percent: number
		potential: number
	}
	armor: {
		level: number
	}
	sicknessDisplay: 'new' | 'old'
}

export type ModalManagerProps = {
	type: 'armor' | 'cont'
	clickType: 'LMB' | 'RMB'
	onClose: () => void
}

export type ModalProps = {
	onClose: () => void
}

export const percentButtons = [
	{
		value: 100,
		color: 'ring-[#B8BCC560] bg-[#B8BCC520] hover:bg-[#B8BCC540]',
	},
	{
		value: 115,
		color: 'ring-[#9DEB9D60] bg-[#22C55E20] hover:bg-[#22C55E40] active:bg-[#22C55E60]',
	},
	{
		value: 130,
		color: 'ring-[#8d8ed960] bg-[#8d8ed920] hover:bg-[#8d8ed940] active:bg-[#8d8ed960]',
	},
	{
		value: 145,
		color: 'ring-[#BF5BAD60] bg-[#BF5BAD20] hover:bg-[#BF5BAD40] active:bg-[#BF5BAD60]',
	},
	{
		value: 160,
		color: 'ring-[#F8717160] bg-[#F8717120] hover:bg-[#F8717140] active:bg-[#F8717160]',
	},
	{
		value: 175,
		color: 'ring-[#FFD70060] bg-[#FFD70020] hover:bg-[#FFD70040] active:bg-[#FFD70060]',
	},
]

export const potentialButtons = [0, 5, 10, 15] as const
