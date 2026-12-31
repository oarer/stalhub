'use client'

import { usePathname } from 'next/navigation'
import { type ReactNode, use } from 'react'
import LocaleProvider from '@/providers/LocaleProvider'
import { loadNamespaces, namespaceNames } from './messages'
import type { Namespace } from './messages.generated'
import { getRequiredNamespacesForPath } from './route-namespaces'
import type { Locale } from './settings'

type Messages = Record<string, unknown>

const loadedCache = new Map<string, unknown>()
const pendingLoads = new Map<string, Promise<void>>()
const failed = new Set<string>()
const resolved = Promise.resolve()

function cacheKey(locale: string, namespace: string): string {
	return `${locale}:${namespace}`
}

function desiredNamespaces(pathname: string): Namespace[] {
	const list = getRequiredNamespacesForPath(pathname)
	return list === 'all' ? [...namespaceNames] : list
}

function seedCache(locale: Locale, initialMessages: Messages) {
	for (const [namespace, value] of Object.entries(initialMessages)) {
		const key = cacheKey(locale, namespace)
		if (!loadedCache.has(key)) loadedCache.set(key, value)
	}
}

function loadMissing(locale: Locale, missing: Namespace[]): Promise<void> {
	if (missing.length === 0) return resolved

	const key = `${locale}:${[...missing].sort().join('|')}`
	const existing = pendingLoads.get(key)
	if (existing) return existing

	const promise = loadNamespaces(locale, missing)
		.then((messages) => {
			for (const [namespace, value] of Object.entries(messages)) {
				loadedCache.set(cacheKey(locale, namespace), value)
			}
		})
		.catch((error) => {
			for (const namespace of missing) {
				failed.add(cacheKey(locale, namespace))
			}
			if (process.env.NODE_ENV !== 'production') {
				console.error(
					'[i18n] failed to load namespaces',
					missing,
					error
				)
			}
		})
		.finally(() => {
			pendingLoads.delete(key)
		})

	pendingLoads.set(key, promise)
	return promise
}

interface Props {
	locale: Locale
	initialMessages: Messages
	children: ReactNode
}

export default function RouteMessagesProvider({
	locale,
	initialMessages,
	children,
}: Props) {
	const pathname = usePathname()
	const desired = desiredNamespaces(pathname)
	const isClient = typeof window !== 'undefined'

	if (isClient) seedCache(locale, initialMessages)

	const missing = isClient
		? desired.filter((namespace) => {
				const key = cacheKey(locale, namespace)
				return !loadedCache.has(key) && !failed.has(key)
			})
		: []

	use(isClient ? loadMissing(locale, missing) : resolved)

	const messages: Messages = {}
	for (const namespace of desired) {
		const value = isClient
			? loadedCache.get(cacheKey(locale, namespace))
			: initialMessages[namespace]
		if (value !== undefined) messages[namespace] = value
	}

	return (
		<LocaleProvider locale={locale} messages={messages}>
			{children}
		</LocaleProvider>
	)
}
