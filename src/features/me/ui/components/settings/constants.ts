import type { BannerMode, BannerType } from '@/entities/user'

export const BANNER_MODES: { value: BannerMode; label: string }[] = [
	{ value: 'NONE', label: 'me.settings.bannerModeNone' },
	{ value: 'COLOR', label: 'me.settings.bannerModeColor' },
	{ value: 'IMAGE', label: 'me.settings.bannerModeImage' },
]

export const BANNER_TYPES: { value: BannerType; label: string }[] = [
	{ value: 'BACKGROUND', label: 'me.settings.bannerTypeBackground' },
	{ value: 'HEADER', label: 'me.settings.bannerTypeHeader' },
]

export const findLabel = <T extends string>(
	options: { value: T; label: string }[],
	value: T | undefined,
	fallback: string
): string => options.find((option) => option.value === value)?.label ?? fallback
