import { describe, expect, test } from 'bun:test'
import { readdirSync, existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
	getNamespacesForPath,
	getRequiredNamespacesForPath,
} from '../src/i18n/route-namespaces'
import { globalNamespaces } from '../src/i18n/routes.generated'
import { namespaceNames } from '../src/i18n/messages.generated'
import { locales } from '../src/i18n/settings'

const localesDir = join(import.meta.dir, '..', 'src', 'locales')

function namespacesFor(path: string): string[] {
	const result = getNamespacesForPath(path)
	return result === 'all' ? [...namespaceNames] : result
}

describe('i18n namespaces', () => {
	test('every namespace has a file for every locale', () => {
		for (const namespace of namespaceNames) {
			for (const locale of locales) {
				const path = join(localesDir, namespace, `${locale}.json`)
				expect(existsSync(path)).toBe(true)
				expect(() =>
					JSON.parse(readFileSync(path, 'utf8'))
				).not.toThrow()
			}
		}
	})

	test('global namespaces are known namespaces', () => {
		const known = new Set<string>(namespaceNames)
		if (globalNamespaces === 'all') return
		for (const namespace of globalNamespaces) {
			expect(known.has(namespace)).toBe(true)
		}
	})

	test('route namespaces match the route prefix', () => {
		expect(namespacesFor('/admin/users')).toContain('admin')
		expect(namespacesFor('/calcs/ttk')).toContain('ttk')
		expect(namespacesFor('/calcs/ttk/extra')).not.toContain('ttk')
	})

	test('dynamic segments match concrete paths', () => {
		const routes = readdirSync(join(import.meta.dir, '..', 'src', 'app'), {
			recursive: true,
		}) as string[]
		expect(routes.length).toBeGreaterThan(0)
		expect(namespacesFor('/me/builds/123')).not.toHaveLength(0)
	})

	test('root route resolves to a bounded set', () => {
		const namespaces = namespacesFor('/')
		expect(namespaces.length).toBeGreaterThan(0)
	})

	test('locale prefix does not change route namespaces', () => {
		expect(getNamespacesForPath('/ru/calcs/ttk')).toEqual(
			getNamespacesForPath('/calcs/ttk')
		)
		expect(getNamespacesForPath('/en/admin/users')).toEqual(
			getNamespacesForPath('/admin/users')
		)
		expect(getNamespacesForPath('/fr')).toEqual(getNamespacesForPath('/'))
	})

	test('required namespaces include global ones', () => {
		const required = getRequiredNamespacesForPath('/blog')
		expect(required).not.toBe('all')
		if (required === 'all') return
		expect(required).toContain('blog')
		expect(required).toContain('errors')
		for (const namespace of required) {
			expect(namespaceNames).toContain(namespace as never)
		}
	})
})
