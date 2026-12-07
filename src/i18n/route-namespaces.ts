import type { Namespace } from './messages.generated'
import type { NamespaceList } from './routes.generated'
import { routeNamespaceEntries } from './routes.generated'

function normalizePath(pathname: string): string {
	const path = pathname.split('?')[0].split('#')[0]
	return path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path || '/'
}

function isCatchAll(segment: string): boolean {
	return segment.startsWith('[...') || segment.startsWith('[[...')
}

function isDynamic(segment: string): boolean {
	return segment.startsWith('[')
}

function matches(pattern: string, pathname: string, exact: boolean): boolean {
	const patternSegments = pattern.split('/').filter(Boolean)
	const pathSegments = pathname.split('/').filter(Boolean)

	for (let index = 0; index < patternSegments.length; index++) {
		const segment = patternSegments[index]
		if (isCatchAll(segment)) return true
		if (index >= pathSegments.length) return false
		if (!isDynamic(segment) && segment !== pathSegments[index]) return false
	}

	return exact ? patternSegments.length === pathSegments.length : true
}

export function getNamespacesForPath(pathname: string): NamespaceList {
	const path = normalizePath(pathname)
	const namespaces = new Set<Namespace>()
	let all = false

	for (const entry of routeNamespaceEntries) {
		if (!matches(entry.pattern, path, entry.exact)) continue

		if (entry.namespaces === 'all') {
			all = true
			continue
		}

		for (const namespace of entry.namespaces) namespaces.add(namespace)
	}

	return all ? 'all' : [...namespaces]
}
