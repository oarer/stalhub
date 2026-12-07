import {
	messagesByLocale,
	type Namespace,
	namespaceNames,
} from './messages.generated'
import type { Locale } from './settings'

export { namespaceNames, type Namespace }

export async function loadNamespaces(
	locale: Locale,
	namespaces: Iterable<Namespace>
): Promise<Record<string, unknown>> {
	const loaders = messagesByLocale[locale]
	const unique = [...new Set(namespaces)]
	const entries = await Promise.all(
		unique.map(async (namespace) => {
			const module = await loaders[namespace]()
			return [namespace, module.default] as const
		})
	)

	return Object.fromEntries(entries)
}

export function loadAllMessages(locale: Locale) {
	return loadNamespaces(locale, namespaceNames)
}
