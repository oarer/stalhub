import { readFileSync } from 'node:fs'
import { relative, resolve } from 'node:path'

const root = resolve(import.meta.dir, '..')

const SLICE_LAYERS = ['features', 'entities'] as const
type SliceLayer = (typeof SLICE_LAYERS)[number]

const LEGACY_LAYERS = ['views', 'services', 'queries', 'stores'] as const

const SPECIFIER_PATTERNS = [
	/\bfrom\s*['"]([^'"]+)['"]/g,
	/\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
	/\bimport\s*['"]([^'"]+)['"]/g,
]

type Slice = {
	layer: SliceLayer
	name: string
}

type Violation = {
	file: string
	specifier: string
	reason: string
}

function listSourceFiles(): string[] {
	return Array.from(
		new Bun.Glob('src/**/*.{ts,tsx}').scanSync({ cwd: root })
	).map((file) => file.replaceAll('\\', '/'))
}

function collectSpecifiers(source: string): string[] {
	const specifiers = new Set<string>()

	for (const pattern of SPECIFIER_PATTERNS) {
		for (const match of source.matchAll(pattern)) {
			specifiers.add(match[1])
		}
	}

	return [...specifiers]
}

function sliceOfFile(file: string): Slice | null {
	for (const layer of SLICE_LAYERS) {
		const prefix = `src/${layer}/`
		if (!file.startsWith(prefix)) continue
		const [name] = file.slice(prefix.length).split('/')
		return name ? { layer, name } : null
	}

	return null
}

function sliceTarget(specifier: string): { slice: Slice; rest: string } | null {
	for (const layer of SLICE_LAYERS) {
		const prefix = `@/${layer}/`
		if (!specifier.startsWith(prefix)) continue
		const [name, ...parts] = specifier.slice(prefix.length).split('/')
		if (!name) return null
		return { slice: { layer, name }, rest: parts.join('/') }
	}

	return null
}

function isPublicEntry(rest: string): boolean {
	return rest === '' || rest === 'index' || rest.startsWith('index.')
}

function isLegacyImport(specifier: string): boolean {
	return LEGACY_LAYERS.some((layer) => specifier.startsWith(`@/${layer}/`))
}

function checkFile(
	file: string,
	source: string,
	violations: Violation[]
): void {
	const owner = sliceOfFile(file)
	const isSharedFile = file.startsWith('src/shared/')

	for (const specifier of collectSpecifiers(source)) {
		const target = sliceTarget(specifier)

		if (target) {
			if (isSharedFile) {
				violations.push({
					file,
					specifier,
					reason: 'shared must not depend on slices',
				})
				continue
			}

			if (!owner) {
				if (!isPublicEntry(target.rest)) {
					violations.push({
						file,
						specifier,
						reason: `outside code must import "${target.slice.name}" via its public entry`,
					})
				}
				continue
			}

			if (target.slice.layer === owner.layer) {
				if (target.slice.name === owner.name) continue

				if (!isPublicEntry(target.rest)) {
					violations.push({
						file,
						specifier,
						reason: `cross-${owner.layer.slice(0, -1)} imports must use the public entry of "${target.slice.name}"`,
					})
				}
				continue
			}

			if (
				owner.layer === 'entities' &&
				target.slice.layer === 'features'
			) {
				violations.push({
					file,
					specifier,
					reason: 'entities must not depend on features',
				})
				continue
			}

			if (!isPublicEntry(target.rest)) {
				violations.push({
					file,
					specifier,
					reason: `cross-layer imports must use the public entry of "${target.slice.name}"`,
				})
			}
			continue
		}

		if (owner && isLegacyImport(specifier)) {
			violations.push({
				file,
				specifier,
				reason: `slice must not depend on legacy ${specifier}`,
			})
		}
	}
}

const violations: Violation[] = []

for (const file of listSourceFiles()) {
	const source = readFileSync(resolve(root, file), 'utf8')
	checkFile(file, source, violations)
}

if (violations.length > 0) {
	console.error(`Architecture check failed (${violations.length}):\n`)

	for (const violation of violations) {
		const file = relative(process.cwd(), resolve(root, violation.file))
		console.error(`  ${file}`)
		console.error(`    ${violation.specifier} — ${violation.reason}`)
	}

	process.exit(1)
}

console.log('Architecture check passed.')
