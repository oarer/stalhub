import {
	existsSync,
	readdirSync,
	readFileSync,
	statSync,
	writeFileSync,
} from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'

const root = resolve(import.meta.dir, '..')
const srcDir = join(root, 'src')
const localesDir = join(srcDir, 'locales')
const locales = ['ru', 'en', 'es', 'fr', 'ko'] as const

const SOURCE_EXTENSIONS = ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs']
const RESOLVE_SUFFIXES = [
	'',
	'.ts',
	'.tsx',
	'.js',
	'.jsx',
	'/index.ts',
	'/index.tsx',
	'/index.js',
	'/index.jsx',
]

type FileAnalysis = {
	namespaces: Set<string>
	wildcard: boolean
	literalNamespaces: Set<string>
	imports: string[]
}

const analysisCache = new Map<string, FileAnalysis>()

function walk(dir: string, result: string[] = []): string[] {
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const path = join(dir, entry.name)
		if (entry.isDirectory()) {
			walk(path, result)
		} else if (SOURCE_EXTENSIONS.some((ext) => entry.name.endsWith(ext))) {
			result.push(path)
		}
	}
	return result
}

function resolveSpecifier(fromFile: string, specifier: string): string | null {
	let base: string | null = null
	if (specifier.startsWith('@/')) base = join(srcDir, specifier.slice(2))
	else if (specifier.startsWith('.'))
		base = resolve(dirname(fromFile), specifier)
	if (!base) return null

	for (const suffix of RESOLVE_SUFFIXES) {
		const candidate = base + suffix
		if (existsSync(candidate) && statSync(candidate).isFile())
			return candidate
	}
	return null
}

const IMPORT_PATTERN =
	/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)['"]([^'"]+)['"]/g

function analyze(file: string): FileAnalysis {
	const cached = analysisCache.get(file)
	if (cached) return cached

	const analysis: FileAnalysis = {
		namespaces: new Set(),
		wildcard: false,
		literalNamespaces: new Set(),
		imports: [],
	}
	analysisCache.set(file, analysis)

	if (!/\.(tsx?|jsx?|mjs|cjs)$/.test(file) || file.includes('/locales/'))
		return analysis

	const source = readFileSync(file, 'utf8')

	for (const match of source.matchAll(/['"`]([A-Za-z_][A-Za-z0-9_]*)\./g)) {
		if (namespaceSet.has(match[1])) analysis.literalNamespaces.add(match[1])
	}

	for (const match of source.matchAll(IMPORT_PATTERN)) {
		const resolved = resolveSpecifier(file, match[1])
		if (resolved) analysis.imports.push(resolved)
	}

	const rootTranslatorVars = new Set<string>()
	const translatorPattern =
		/\b(useTranslations|getTranslations)\s*\(([^)]*)\)/g
	for (const match of source.matchAll(translatorPattern)) {
		const args = match[2].trim()
		if (args === '') {
			const before = source.slice(
				Math.max(0, match.index - 120),
				match.index
			)
			const assignment = before.match(
				/(?:const|let|var)\s+(\w+)\s*=\s*(?:await\s+)?$/
			)
			if (assignment) rootTranslatorVars.add(assignment[1])
			continue
		}

		const literal = args.match(/^['"]([^'"]+)['"]/)
		if (literal) {
			analysis.namespaces.add(literal[1].split('.')[0])
			continue
		}

		analysis.wildcard = true
	}

	for (const variable of rootTranslatorVars) {
		const callPattern = new RegExp(
			`\\b${variable}\\s*\\(\\s*([^)]*)\\)`,
			'g'
		)
		for (const match of source.matchAll(callPattern)) {
			const arg = match[1].trim()
			const literal = arg.match(/^['"]([^'"]+)['"]/)
			if (literal) {
				analysis.namespaces.add(literal[1].split('.')[0])
				continue
			}
			const template = arg.match(/^`([^`]*)`/)
			if (template) {
				const prefix = template[1]
				if (!prefix.startsWith('${') && prefix.includes('.')) {
					analysis.namespaces.add(prefix.split('.')[0])
					continue
				}
			}
			analysis.wildcard = true
		}
	}

	return analysis
}

function collect(file: string): {
	namespaces: Set<string>
	literalNamespaces: Set<string>
	wildcard: boolean
} {
	const namespaces = new Set<string>()
	const literalNamespaces = new Set<string>()
	let wildcard = false
	const visited = new Set<string>()
	const queue = [file]

	while (queue.length > 0) {
		const current = queue.pop()!
		if (visited.has(current)) continue
		visited.add(current)

		const analysis = analyze(current)
		for (const namespace of analysis.namespaces) namespaces.add(namespace)
		for (const namespace of analysis.literalNamespaces)
			literalNamespaces.add(namespace)
		if (analysis.wildcard) wildcard = true
		queue.push(...analysis.imports)
	}

	return { namespaces, literalNamespaces, wildcard }
}

function discoverNamespaces(): string[] {
	return readdirSync(localesDir, { withFileTypes: true })
		.filter((entry) => entry.isDirectory())
		.map((entry) => entry.name)
		.sort()
}

const namespaces = discoverNamespaces()
const namespaceSet = new Set(namespaces)

function normalizeNamespaces(set: Set<string>): string[] {
	return [...set].filter((namespace) => namespaceSet.has(namespace)).sort()
}

function appRoutePath(file: string): string {
	const dir = relative(join(srcDir, 'app'), dirname(file))
	const segments = dir
		.split(/[\\/]/)
		.filter(Boolean)
		.filter(
			(segment) => !(segment.startsWith('(') && segment.endsWith(')'))
		)
		.filter((segment) => !segment.startsWith('@'))
	return segments.length > 0 ? `/${segments.join('/')}` : '/'
}

type Entry = {
	pattern: string
	exact: boolean
	namespaces: string[] | 'all'
}

const entries = new Map<string, Entry>()
const globalNamespaces = new Set<string>()
let globalWildcard = false

function resolveNamespaces(file: string): string[] | 'all' {
	const { namespaces: found, literalNamespaces, wildcard } = collect(file)
	const result = new Set(normalizeNamespaces(found))
	if (wildcard) {
		for (const namespace of normalizeNamespaces(literalNamespaces)) {
			result.add(namespace)
		}
		if (result.size === 0) return 'all'
	}
	return [...result].sort()
}

function addEntry(pattern: string, exact: boolean, file: string) {
	const resolved = resolveNamespaces(file)
	const key = `${exact ? 'exact' : 'prefix'}:${pattern}`
	const existing = entries.get(key)
	const merged = new Set<string>(
		existing && existing.namespaces !== 'all' ? existing.namespaces : []
	)
	if (resolved !== 'all')
		for (const namespace of resolved) merged.add(namespace)
	const isAll = resolved === 'all' || existing?.namespaces === 'all'
	entries.set(key, {
		pattern,
		exact,
		namespaces: isAll ? 'all' : [...merged].sort(),
	})
}

const appFiles = walk(join(srcDir, 'app'))
const APP_KINDS = [
	'layout',
	'template',
	'page',
	'error',
	'not-found',
	'loading',
	'global-error',
]

for (const file of appFiles) {
	const name = file
		.split(/[\\/]/)
		.pop()!
		.replace(/\.\w+$/, '')
	if (!APP_KINDS.includes(name)) continue

	const pattern = appRoutePath(file)

	if (name === 'global-error') continue

	if (name === 'layout' && pattern === '/') {
		const resolved = resolveNamespaces(file)
		if (resolved === 'all') {
			globalWildcard = true
		} else {
			for (const namespace of resolved) globalNamespaces.add(namespace)
		}
		continue
	}

	if (name === 'template' && pattern === '/') continue

	addEntry(pattern, name === 'page', file)
}

const sortedEntries = [...entries.values()].sort((a, b) => {
	if (a.exact !== b.exact) return a.exact ? 1 : -1
	return b.pattern.length - a.pattern.length
})

const messagesFile = join(srcDir, 'i18n', 'messages.generated.ts')
const routesFile = join(srcDir, 'i18n', 'routes.generated.ts')

const namespaceList = namespaces
	.map((namespace) => `\t'${namespace}'`)
	.join(',\n')

const loaderLines: string[] = []
for (const locale of locales) {
	const loaders = namespaces
		.map(
			(namespace) =>
				`\t\t${namespace}: () => import('@/locales/${namespace}/${locale}.json'),`
		)
		.join('\n')
	loaderLines.push(`\t${locale}: {\n${loaders}\n\t},`)
}

writeFileSync(
	messagesFile,
	`// This file is generated by scripts/generate-i18n.ts. Do not edit manually.

import type { Locale } from './settings'

export const namespaceNames = [
${namespaceList},
] as const

export type Namespace = (typeof namespaceNames)[number]

type MessagesLoader = () => Promise<{ default: Record<string, unknown> }>

export const messagesByLocale: Record<
	Locale,
	Record<Namespace, MessagesLoader>
> = {
${loaderLines.join('\n')}
}
`
)

const entryLines = sortedEntries
	.map((entry) => {
		const namespacesValue =
			entry.namespaces === 'all'
				? `'all'`
				: `[${entry.namespaces.map((namespace) => `'${namespace}'`).join(', ')}]`
		return `\t{ pattern: '${entry.pattern}', exact: ${entry.exact}, namespaces: ${namespacesValue} },`
	})
	.join('\n')

const globalValue = globalWildcard
	? `'all'`
	: `[${[...globalNamespaces]
			.sort()
			.map((namespace) => `'${namespace}'`)
			.join(', ')}]`

writeFileSync(
	routesFile,
	`// This file is generated by scripts/generate-i18n.ts. Do not edit manually.

import type { Namespace } from './messages.generated'

export type NamespaceList = Namespace[] | 'all'

export type RouteNamespaceEntry = {
	pattern: string
	exact: boolean
	namespaces: NamespaceList
}

export const globalNamespaces: NamespaceList = ${globalValue}

export const routeNamespaceEntries: RouteNamespaceEntry[] = [
${entryLines}
]
`
)

const allRoutes = sortedEntries.filter(
	(entry) => entry.namespaces === 'all'
).length
console.log(
	`Generated ${namespaces.length} namespaces, ${sortedEntries.length} route entries (${allRoutes} fallback to all).`
)
console.log(
	`Global namespaces: ${globalWildcard ? 'all' : [...globalNamespaces].sort().join(', ') || '(none)'}`
)
