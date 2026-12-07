import { headers } from 'next/headers'
import { getLocale } from 'next-intl/server'
import type { ReactNode } from 'react'
import { loadNamespaces, namespaceNames } from '@/i18n/messages'
import { getNamespacesForPath } from '@/i18n/route-namespaces'
import { resolveLocale } from '@/i18n/settings'
import LocaleProvider from '@/providers/LocaleProvider'

export default async function Template({ children }: { children: ReactNode }) {
	const locale = resolveLocale(await getLocale())
	const headersList = await headers()
	const pathname = headersList.get('X-Path')?.split('?')[0] ?? '/'
	const namespaces = getNamespacesForPath(pathname)
	const messages = await loadNamespaces(
		locale,
		namespaces === 'all' ? namespaceNames : namespaces
	)

	return (
		<LocaleProvider locale={locale} messages={messages}>
			{children}
		</LocaleProvider>
	)
}
