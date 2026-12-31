import {
	existsSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from 'node:fs'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dir, '..')
const localesDir = join(root, 'src/locales')
const locales = ['ru', 'en', 'es', 'fr', 'ko'] as const

type Json = Record<string, unknown>

function isRecord(value: unknown): value is Json {
	return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function readJson(path: string): Json {
	return JSON.parse(readFileSync(path, 'utf8')) as Json
}

function writeJson(path: string, value: unknown) {
	mkdirSync(join(path, '..'), { recursive: true })
	writeFileSync(path, `${JSON.stringify(value, null, '\t')}\n`)
}

function canonical(value: unknown): unknown {
	if (Array.isArray(value)) return value.map(canonical)
	if (!isRecord(value)) return value
	return Object.fromEntries(
		Object.keys(value)
			.sort()
			.map((key) => [key, canonical(value[key])])
	)
}

function withoutEmptyNamespaces(value: Json): Json {
	return Object.fromEntries(
		Object.entries(value).filter(
			([, child]) => !(isRecord(child) && Object.keys(child).length === 0)
		)
	)
}

function deepEqual(a: unknown, b: unknown): boolean {
	return (
		JSON.stringify(canonical(withoutEmptyNamespaces(a as Json))) ===
		JSON.stringify(canonical(withoutEmptyNamespaces(b as Json)))
	)
}

function keyPaths(value: unknown, prefix = ''): string[] {
	if (!isRecord(value)) return [prefix]
	return Object.entries(value).flatMap(([key, child]) =>
		keyPaths(child, prefix ? `${prefix}.${key}` : key)
	)
}

function loadLegacy(locale: string): Json | null {
	const path = join(localesDir, `${locale}.json`)
	if (!existsSync(path)) return null

	const messages = readJson(path)
	const result: Json = { ...messages }

	for (const namespace of ['markers', 'commissions']) {
		const nsPath = join(localesDir, namespace, `${locale}.json`)
		if (existsSync(nsPath)) result[namespace] = readJson(nsPath)
	}

	return result
}

function loadNamespaced(locale: string, namespaces: string[]): Json {
	const result: Json = {}

	for (const namespace of namespaces) {
		const path = join(localesDir, namespace, `${locale}.json`)
		if (!existsSync(path)) continue
		result[namespace] = readJson(path)
	}

	return result
}

function discoverNamespaces(): string[] {
	return readdirSync(localesDir, { withFileTypes: true })
		.filter((entry) => entry.isDirectory())
		.map((entry) => entry.name)
		.sort()
}

const legacy = new Map<string, Json>()

for (const locale of locales) {
	const value = loadLegacy(locale)
	if (value) legacy.set(locale, value)
}

if (legacy.size > 0) {
	const namespaces = new Set<string>(discoverNamespaces())
	for (const value of legacy.values()) {
		for (const key of Object.keys(value)) namespaces.add(key)
	}

	for (const [locale, value] of legacy) {
		for (const namespace of namespaces) {
			const data = value[namespace] ?? {}
			writeJson(join(localesDir, namespace, `${locale}.json`), data)
		}
	}

	for (const [locale, original] of legacy) {
		const split = loadNamespaced(locale, [...namespaces].sort())
		if (!deepEqual(original, split)) {
			throw new Error(`Round-trip mismatch for locale "${locale}"`)
		}
		rmSync(join(localesDir, `${locale}.json`))
	}

	console.log(
		`Split ${namespaces.size} namespaces for ${locales.length} locales.`
	)
} else {
	console.log('Legacy locale files not found, verifying existing split.')
}

const namespaces = discoverNamespaces()
let failures = 0

for (const namespace of namespaces) {
	const reference = readJson(join(localesDir, namespace, 'en.json'))
	const referenceKeys = keyPaths(reference).sort()

	for (const locale of locales) {
		const path = join(localesDir, namespace, `${locale}.json`)
		if (!existsSync(path)) {
			console.error(`${namespace}/${locale}: missing file`)
			failures++
			continue
		}

		const keys = keyPaths(readJson(path)).sort()
		const missing = referenceKeys.filter((key) => !keys.includes(key))
		const extra = keys.filter((key) => !referenceKeys.includes(key))

		if (missing.length > 0 || extra.length > 0) {
			console.error(
				`${namespace}/${locale}: ${missing.length} missing, ${extra.length} extra keys`
			)
			for (const key of missing.slice(0, 10))
				console.error(`  missing: ${key}`)
			for (const key of extra.slice(0, 10))
				console.error(`  extra: ${key}`)
			failures++
		}
	}
}

if (failures > 0) {
	const message = `${failures} locale file(s) have key differences.`
	if (process.argv.includes('--strict')) {
		console.error(message)
		process.exit(1)
	}
	console.warn(`${message} Run with --strict to fail on this.`)
}

console.log(
	`Checked ${namespaces.length} namespaces across ${locales.length} locales.`
)
