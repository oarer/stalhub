export const locales = ['ru', 'en', 'es', 'fr', 'ko'] as const
export const defaultLocale = 'ru'

export type Locale = (typeof locales)[number]

export function resolveLocale(value: string | undefined): Locale {
	return locales.includes(value as Locale) ? (value as Locale) : defaultLocale
}
