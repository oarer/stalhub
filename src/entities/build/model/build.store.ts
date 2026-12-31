import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { createDebouncedJSONStorage } from '@/shared/lib/persist-storage'
import type {
	Art,
	BoostCategory,
	Build,
	BuildDefaults,
} from '@/types/build.type'
import type { SicknessKey } from '@/types/sickness.type'
import { getQualityByPercent } from '@/utils/artUtils'
import { buildSignature } from '../model/build-sync'

export type SavedBuild = {
	id: string
	name: string
	build: Build
	defaults: BuildDefaults
	apiBuildId?: string
	tags?: string[]
	createdAt: number
	updatedAt: number
}

type BuildState = {
	build: Build
	defaults: BuildDefaults
	savedBuilds: SavedBuild[]
	currentBuildId: string | null

	setDefaults: (defaults: Partial<BuildDefaults>) => void

	addArt: (
		id: string,
		data?: Partial<Art>,
		placeInSlot?: number,
		buildId?: string
	) => void
	updateArt: (id: string, data: Partial<Art>, buildId?: string) => void
	removeArt: (id: string, buildId?: string) => void
	copyArt: (instanceId: string, toSlot: number, buildId?: string) => void

	setArmor: (id: string, level?: number) => void
	removeArmor: () => void

	setContainer: (id: string, slotsCount: number, buildId?: string) => void
	removeContainer: (buildId?: string) => void

	setBoost: (category: BoostCategory, boostId: string) => void
	setBoosts: (boosts: Record<BoostCategory, string | null>) => void
	removeBoost: (category: BoostCategory) => void

	setKnife: (knifeId: string) => void
	removeKnife: () => void
	setGrenade: (grenadeId: string) => void
	removeGrenade: () => void

	setReaction: (reaction: NonNullable<Build['reaction']>) => void
	removeReaction: () => void

	setSicknessLevel: (key: SicknessKey, level: number) => void
	removeSickness: (key: SicknessKey) => void

	assignArtToSlot: (
		artId: string,
		slotIndex: number,
		override?: boolean
	) => boolean
	unassignSlot: (slotIndex: number) => void
	findSlotOfArt: (artId: string) => number | -1

	resetBuild: () => void

	saveBuild: (name: string) => void
	loadBuild: (id: string) => void
	loadFromApi: (
		apiBuildId: string,
		name: string,
		buildData: Build,
		tags?: string[]
	) => void
	deleteBuild: (id: string) => void
	updateBuild: (
		id: string,
		data: Partial<Pick<SavedBuild, 'name' | 'apiBuildId' | 'tags'>>
	) => void
	autoSave: () => void
	replaceSavedBuild: (saved: SavedBuild) => void

	exportBuild: (name?: string) => Promise<string | null>
	importBuild: (encoded: string) => Promise<boolean>
}

const initialBuild: Build = {
	arts: [],
	boost: {
		'item.effects.effect_type.long_time_medicine': null,
		'item.effects.effect_type.mobility': null,
		'item.effects.effect_type.short_time_medicine': null,
		'item.effects.effect_type.protection': null,
		'item.effects.effect_type.healing': null,
		'item.effects.effect_type.accumulation': null,
	},
	knife: null,
	grenade: null,
	armor: null,
	container: null,
	reaction: null,
}

const initialDefaults: BuildDefaults = {
	art: {
		percent: 85,
		potential: 0,
	},
	armor: {
		level: 15,
	},
	sicknessDisplay: 'new',
}

export const normalizeBuildArtifacts = (build: Build): Build => {
	if (!build.container) {
		return build.arts.length === 0 ? build : { ...build, arts: [] }
	}

	const artsById = new Map(build.arts.map((art) => [art.instance_id, art]))
	const assignedIds = new Set<string>()
	const slots = build.container.slots.map((instanceId) => {
		if (
			!instanceId ||
			!artsById.has(instanceId) ||
			assignedIds.has(instanceId)
		) {
			return null
		}

		assignedIds.add(instanceId)
		return instanceId
	})

	return {
		...build,
		arts: build.arts.filter((art) => assignedIds.has(art.instance_id)),
		container: { ...build.container, slots },
	}
}

const createInstanceId = () => crypto.randomUUID()

const toSnakeCaseArt = (art: Art): Art => {
	const instanceId = (art as unknown as Record<string, unknown>).instanceId
	const itemId = (art as unknown as Record<string, unknown>).itemId
	const selectedStats = (art as unknown as Record<string, unknown>)
		.selectedStats
	const qualityClass = (art as unknown as Record<string, unknown>)
		.qualityClass

	return {
		instance_id: art.instance_id ?? (instanceId as string),
		item_id: art.item_id ?? (itemId as string),
		percent: art.percent,
		potential: art.potential,
		selected_stats:
			art.selected_stats ??
			(selectedStats as (string | null)[]) ??
			Array(3).fill(null),
		quality_class:
			art.quality_class ?? (qualityClass as Art['quality_class']),
	}
}

const migrateBuild = (build: Build): Build => ({
	...build,
	arts: build.arts.map(toSnakeCaseArt),
})

type BuildTarget = {
	build: Build
	defaults: BuildDefaults
	savedIndex: number | null
}

function getBuildTarget(
	state: BuildState,
	buildId?: string
): BuildTarget | null {
	if (!buildId || buildId === state.currentBuildId) {
		return {
			build: state.build,
			defaults: state.defaults,
			savedIndex: null,
		}
	}

	const savedIndex = state.savedBuilds.findIndex((b) => b.id === buildId)
	if (savedIndex === -1) return null

	const saved = state.savedBuilds[savedIndex]
	return {
		build: saved.build,
		defaults: saved.defaults,
		savedIndex,
	}
}

function commitBuildTarget(
	set: (
		state:
			| Partial<BuildState>
			| ((state: BuildState) => Partial<BuildState>)
	) => void,
	get: () => BuildState,
	target: BuildTarget,
	nextBuild: Build
) {
	if (target.savedIndex === null) {
		set({ build: nextBuild })
		doAutoSave(set, get)
		return
	}

	set((state) => ({
		savedBuilds: state.savedBuilds.map((saved, index) =>
			index === target.savedIndex
				? buildSignature({ ...saved, build: nextBuild }) ===
					buildSignature(saved)
					? saved
					: { ...saved, build: nextBuild, updatedAt: Date.now() }
				: saved
		),
	}))
}

function addArtToBuild(
	build: Build,
	defaults: BuildDefaults,
	itemId: string,
	data: Partial<Art>,
	placeInSlot: number
): Build | null {
	const container = build.container
	if (!container) return null
	if (placeInSlot < 0 || placeInSlot >= container.slots.length) return null

	const existingInstanceId = container.slots[placeInSlot]
	const existingArt = build.arts.find(
		(a) => a.instance_id === existingInstanceId
	)

	if (existingArt?.item_id === itemId) return build

	const d = defaults.art
	const percent = data.percent ?? d.percent
	const instanceId = createInstanceId()

	return {
		...build,
		arts: [
			...build.arts.filter((a) => a.instance_id !== existingInstanceId),
			{
				instance_id: instanceId,
				item_id: itemId,
				percent,
				potential: data.potential ?? d.potential,
				selected_stats: data.selected_stats ?? Array(3).fill(null),
				quality_class:
					data.quality_class ?? getQualityByPercent(percent),
			},
		],
		container: {
			...container,
			slots: container.slots.map((s, i) =>
				i === placeInSlot ? instanceId : s
			),
		},
	}
}

function updateArtInBuild(
	build: Build,
	instanceId: string,
	data: Partial<Art>
): Build {
	return {
		...build,
		arts: build.arts.map((art) => {
			if (art.instance_id !== instanceId) return art

			const nextPercent = data.percent ?? art.percent

			return {
				...art,
				...data,
				selected_stats:
					data.selected_stats ??
					art.selected_stats ??
					Array(3).fill(null),
				quality_class:
					data.quality_class ??
					(data.percent != null
						? getQualityByPercent(nextPercent)
						: art.quality_class),
			}
		}),
	}
}

function removeArtFromBuild(build: Build, id: string): Build {
	const arts = build.arts.filter((a) => a.instance_id !== id)

	const container = build.container
		? {
				...build.container,
				slots: build.container.slots.map((s) => (s === id ? null : s)),
			}
		: build.container

	return {
		...build,
		arts,
		container,
	}
}

function copyArtInBuild(
	build: Build,
	instanceId: string,
	toSlot: number
): Build | null {
	const container = build.container
	if (!container) return null
	if (toSlot < 0 || toSlot >= container.slots.length) return null

	const sourceArt = build.arts.find((a) => a.instance_id === instanceId)
	if (!sourceArt) return null

	const newInstanceId = createInstanceId()
	const existingInstanceId = container.slots[toSlot]

	return {
		...build,
		arts: [
			...build.arts.filter((a) => a.instance_id !== existingInstanceId),
			{
				...sourceArt,
				instance_id: newInstanceId,
			},
		],
		container: {
			...container,
			slots: container.slots.map((s, i) =>
				i === toSlot ? newInstanceId : s
			),
		},
	}
}

function setContainerInBuild(
	build: Build,
	id: string,
	slotsCount: number
): Build {
	const prevSlots = build.container?.slots ?? []

	let newSlots: (string | null)[]

	if (slotsCount <= prevSlots.length) {
		newSlots = prevSlots.slice(0, slotsCount)
	} else {
		newSlots = [
			...prevSlots,
			...Array.from(
				{ length: slotsCount - prevSlots.length },
				() => null
			),
		]
	}

	return normalizeBuildArtifacts({
		...build,
		container: {
			id,
			slots: newSlots,
		},
	})
}

function removeContainerFromBuild(build: Build): Build {
	return normalizeBuildArtifacts({
		...build,
		container: null,
	})
}

const doAutoSave = (
	set: (
		state:
			| Partial<BuildState>
			| ((state: BuildState) => Partial<BuildState>)
	) => void,
	get: () => BuildState
) => {
	const { build, defaults, savedBuilds, currentBuildId } = get()

	if (!currentBuildId) {
		const now = Date.now()
		const id = crypto.randomUUID()
		const newBuild: SavedBuild = {
			id,
			name: 'Новая сборка',
			build,
			defaults,
			createdAt: now,
			updatedAt: now,
		}
		set({
			savedBuilds: [...savedBuilds, newBuild],
			currentBuildId: id,
		})
		return
	}

	const index = savedBuilds.findIndex((b) => b.id === currentBuildId)
	if (index === -1) return

	const saved = savedBuilds[index]
	if (
		buildSignature({
			...saved,
			build,
			defaults,
		}) === buildSignature(saved)
	) {
		return
	}

	const nextSavedBuilds = savedBuilds.slice()
	nextSavedBuilds[index] = {
		...saved,
		build,
		defaults,
		updatedAt: Date.now(),
	}

	set({ savedBuilds: nextSavedBuilds })
}

export const useBuildStore = create<BuildState>()(
	persist(
		(set, get) => ({
			build: initialBuild,
			defaults: initialDefaults,
			savedBuilds: [],
			currentBuildId: null,

			setDefaults: (defaults) => {
				set((state) => ({
					defaults: {
						...state.defaults,
						...defaults,
					},
				}))
				doAutoSave(set, get)
			},

			addArt: (itemId, data = {}, placeInSlot, buildId) => {
				if (placeInSlot == null) return false

				const target = getBuildTarget(get(), buildId)
				if (!target) return false

				const nextBuild = addArtToBuild(
					target.build,
					target.defaults,
					itemId,
					data,
					placeInSlot
				)
				if (!nextBuild) return false

				commitBuildTarget(set, get, target, nextBuild)
				return nextBuild.container?.slots[placeInSlot] ?? false
			},

			updateArt: (instanceId, data, buildId) => {
				const target = getBuildTarget(get(), buildId)
				if (!target) return

				commitBuildTarget(
					set,
					get,
					target,
					updateArtInBuild(target.build, instanceId, data)
				)
			},

			removeArt: (id, buildId) => {
				const target = getBuildTarget(get(), buildId)
				if (!target) return

				commitBuildTarget(
					set,
					get,
					target,
					removeArtFromBuild(target.build, id)
				)
			},

			copyArt: (instanceId, toSlot, buildId) => {
				const target = getBuildTarget(get(), buildId)
				if (!target) return

				const nextBuild = copyArtInBuild(
					target.build,
					instanceId,
					toSlot
				)
				if (!nextBuild) return

				commitBuildTarget(set, get, target, nextBuild)
			},

			setArmor: (id, level) => {
				const d = get().defaults.armor

				set((state) => ({
					build: {
						...state.build,
						armor: {
							id,
							level: level ?? d.level,
						},
					},
				}))
				doAutoSave(set, get)
			},

			removeArmor: () => {
				set((state) => ({
					build: { ...state.build, armor: null },
				}))
				doAutoSave(set, get)
			},

			setContainer: (id: string, slotsCount: number, buildId) => {
				const target = getBuildTarget(get(), buildId)
				if (!target) return

				commitBuildTarget(
					set,
					get,
					target,
					setContainerInBuild(target.build, id, slotsCount)
				)
			},

			removeContainer: (buildId) => {
				const target = getBuildTarget(get(), buildId)
				if (!target) return

				commitBuildTarget(
					set,
					get,
					target,
					removeContainerFromBuild(target.build)
				)
			},

			setBoost: (category, boostId) => {
				set((state) => ({
					build: {
						...state.build,
						boost: {
							...state.build.boost,
							[category]: boostId,
						},
					},
				}))
				doAutoSave(set, get)
			},

			setBoosts: (boosts) => {
				set((state) => ({
					build: {
						...state.build,
						boost: { ...boosts },
					},
				}))
				doAutoSave(set, get)
			},

			removeBoost: (category) => {
				set((state) => ({
					build: {
						...state.build,
						boost: {
							...state.build.boost,
							[category]: null,
						},
					},
				}))
				doAutoSave(set, get)
			},

			setKnife: (knifeId) => {
				set((state) => ({
					build: {
						...state.build,
						knife: knifeId,
					},
				}))
				doAutoSave(set, get)
			},

			removeKnife: () => {
				set((state) => ({
					build: {
						...state.build,
						knife: null,
					},
				}))
				doAutoSave(set, get)
			},

			setGrenade: (grenadeId) => {
				set((state) => ({
					build: {
						...state.build,
						grenade: grenadeId,
					},
				}))
				doAutoSave(set, get)
			},

			removeGrenade: () => {
				set((state) => ({
					build: {
						...state.build,
						grenade: null,
					},
				}))
				doAutoSave(set, get)
			},

			setReaction: (reaction) => {
				set((state) => ({
					build: {
						...state.build,
						reaction,
					},
				}))
				doAutoSave(set, get)
			},

			removeReaction: () => {
				set((state) => ({
					build: {
						...state.build,
						reaction: null,
					},
				}))
				doAutoSave(set, get)
			},

			setSicknessLevel: (key, level) => {
				set((state) => {
					const sickness = { ...state.build.sickness }
					if (level <= 0) {
						delete sickness[key]
					} else {
						sickness[key] = level
					}
					return {
						build: {
							...state.build,
							sickness:
								Object.keys(sickness).length > 0
									? sickness
									: undefined,
						},
					}
				})
				doAutoSave(set, get)
			},

			removeSickness: (key) => {
				set((state) => {
					const sickness = { ...state.build.sickness }
					delete sickness[key]
					return {
						build: {
							...state.build,
							sickness:
								Object.keys(sickness).length > 0
									? sickness
									: undefined,
						},
					}
				})
				doAutoSave(set, get)
			},

			assignArtToSlot: (artId, slotIndex, override = false) => {
				const { container, arts } = get().build
				if (!container) return false
				if (slotIndex < 0 || slotIndex >= container.slots.length)
					return false
				if (!arts.find((a) => a.instance_id === artId)) return false

				const prev = container.slots.indexOf(artId)
				if (prev !== -1) {
					if (prev === slotIndex) return true
					set((s) => ({
						build: {
							...s.build,
							container: {
								...s.build.container!,
								slots: s.build.container!.slots.map((v, i) =>
									i === prev ? null : v
								),
							},
						},
					}))
				}

				if (container.slots[slotIndex] === null) {
					set((s) => ({
						build: {
							...s.build,
							container: {
								...s.build.container!,
								slots: s.build.container!.slots.map((v, i) =>
									i === slotIndex ? artId : v
								),
							},
						},
					}))
					doAutoSave(set, get)
					return true
				}

				if (override) {
					set((s) => ({
						build: normalizeBuildArtifacts({
							...s.build,
							container: {
								...s.build.container!,
								slots: s.build.container!.slots.map((v, i) =>
									i === slotIndex ? artId : v
								),
							},
						}),
					}))
					doAutoSave(set, get)
					return true
				}

				return false
			},

			unassignSlot: (slotIndex) => {
				set((state) => {
					if (!state.build.container) return { build: state.build }
					if (
						slotIndex < 0 ||
						slotIndex >= state.build.container.slots.length
					)
						return { build: state.build }

					return {
						build: normalizeBuildArtifacts({
							...state.build,
							container: {
								...state.build.container,
								slots: state.build.container.slots.map(
									(v, i) => (i === slotIndex ? null : v)
								),
							},
						}),
					}
				})
				doAutoSave(set, get)
			},

			findSlotOfArt: (artId) => {
				const { container } = get().build
				if (!container) return -1
				return container.slots.indexOf(artId)
			},

			resetBuild: () =>
				set({ build: initialBuild, currentBuildId: null }),

			saveBuild: (name) => {
				const { build, defaults, savedBuilds } = get()
				const now = Date.now()
				const id = crypto.randomUUID()

				const newBuild: SavedBuild = {
					id,
					name,
					build: JSON.parse(JSON.stringify(build)),
					defaults: JSON.parse(JSON.stringify(defaults)),
					createdAt: now,
					updatedAt: now,
				}

				set({
					savedBuilds: [...savedBuilds, newBuild],
					currentBuildId: id,
				})
			},

			loadBuild: (id) => {
				const { build, defaults, savedBuilds, currentBuildId } = get()

				if (currentBuildId) {
					const currentIndex = savedBuilds.findIndex(
						(b) => b.id === currentBuildId
					)
					if (currentIndex !== -1) {
						const current = savedBuilds[currentIndex]
						const nextBuild = JSON.parse(
							JSON.stringify(build)
						) as Build
						const nextDefaults = JSON.parse(
							JSON.stringify(defaults)
						) as BuildDefaults

						if (
							buildSignature({
								...current,
								build: nextBuild,
								defaults: nextDefaults,
							}) !== buildSignature(current)
						) {
							savedBuilds[currentIndex] = {
								...current,
								build: nextBuild,
								defaults: nextDefaults,
								updatedAt: Date.now(),
							}
						}
					}
				}

				const saved = savedBuilds.find((b) => b.id === id)
				if (!saved) {
					// Keep the flushed edits even if the target vanished.
					set({ savedBuilds: [...savedBuilds] })
					return
				}

				set({
					savedBuilds: [...savedBuilds],
					build: normalizeBuildArtifacts(
						JSON.parse(JSON.stringify(saved.build))
					),
					defaults: JSON.parse(JSON.stringify(saved.defaults)),
					currentBuildId: id,
				})
			},

			loadFromApi: (apiBuildId, name, buildData, tags) => {
				const { savedBuilds } = get()

				const existing = savedBuilds.find(
					(b) => b.apiBuildId === apiBuildId
				)
				if (existing) {
					set({
						build: normalizeBuildArtifacts(
							JSON.parse(JSON.stringify(existing.build))
						),
						defaults: JSON.parse(JSON.stringify(existing.defaults)),
						currentBuildId: existing.id,
					})
					return
				}

				const now = Date.now()
				const id = crypto.randomUUID()
				const newBuild: SavedBuild = {
					id,
					name,
					build: normalizeBuildArtifacts(
						migrateBuild(
							JSON.parse(JSON.stringify(buildData)) as Build
						)
					),
					defaults: JSON.parse(JSON.stringify(initialDefaults)),
					apiBuildId,
					tags,
					createdAt: now,
					updatedAt: now,
				}
				set({
					savedBuilds: [...savedBuilds, newBuild],
					currentBuildId: id,
				})
			},

			deleteBuild: (id) => {
				const { savedBuilds, currentBuildId } = get()
				set({
					savedBuilds: savedBuilds.filter((b) => b.id !== id),
					currentBuildId:
						currentBuildId === id ? null : currentBuildId,
				})
			},

			updateBuild: (id, data) => {
				const { savedBuilds } = get()
				set({
					savedBuilds: savedBuilds.map((b) =>
						b.id === id
							? { ...b, ...data, updatedAt: Date.now() }
							: b
					),
				})
			},

			autoSave: () => {
				doAutoSave(set, get)
			},

			replaceSavedBuild: (saved) => {
				const {
					id,
					name,
					build,
					defaults,
					apiBuildId,
					tags,
					createdAt,
					updatedAt,
				} = saved
				const normalized = normalizeBuildArtifacts(
					JSON.parse(JSON.stringify(build))
				)
				const next: SavedBuild = {
					id,
					name,
					build: normalized,
					defaults: JSON.parse(
						JSON.stringify(defaults)
					) as BuildDefaults,
					apiBuildId,
					tags,
					createdAt,
					updatedAt,
				}

				set((state) => {
					const isCurrent = state.currentBuildId === id
					const exists = state.savedBuilds.some(
						(build) => build.id === id
					)
					return {
						savedBuilds: exists
							? state.savedBuilds.map((build) =>
									build.id === id ? next : build
								)
							: [...state.savedBuilds, next],
						build: isCurrent
							? normalizeBuildArtifacts(
									JSON.parse(JSON.stringify(normalized))
								)
							: state.build,
						defaults: isCurrent
							? (JSON.parse(
									JSON.stringify(next.defaults)
								) as BuildDefaults)
							: state.defaults,
					}
				})
			},

			exportBuild: async (name?: string) => {
				const { build, defaults } = get()
				const data = JSON.stringify({ name, build, defaults })
				const uint8Array = new TextEncoder().encode(data)

				const cs = new CompressionStream('gzip')
				const writer = cs.writable.getWriter()
				writer.write(uint8Array)
				writer.close()

				const response = new Response(cs.readable)
				const buffer = await response.arrayBuffer()
				const compressed = new Uint8Array(buffer)

				const blob = new Blob([compressed])
				const url = await new Promise<string>((resolve) => {
					const reader = new FileReader()
					reader.onloadend = () => resolve(reader.result as string)
					reader.readAsDataURL(blob)
				})
				return url.split(',')[1]
			},

			importBuild: async (encoded) => {
				try {
					const binary = atob(encoded)
					const bytes = new Uint8Array(binary.length)
					for (let i = 0; i < binary.length; i++) {
						bytes[i] = binary.charCodeAt(i)
					}

					const ds = new DecompressionStream('gzip')
					const writer = ds.writable.getWriter()
					writer.write(bytes)
					writer.close()

					const response = new Response(ds.readable)
					const buffer = await response.arrayBuffer()
					const decompressed = new Uint8Array(buffer)

					const data = JSON.parse(
						new TextDecoder().decode(decompressed)
					)
					if (data.build && data.defaults) {
						const now = Date.now()
						const id = crypto.randomUUID()
						const buildName = data.name || 'Новая сборка'
						const migrated = normalizeBuildArtifacts(
							migrateBuild(data.build)
						)
						const newBuild: SavedBuild = {
							id,
							name: buildName,
							build: migrated,
							defaults: data.defaults,
							createdAt: now,
							updatedAt: now,
						}
						const { savedBuilds } = get()
						set({
							build: migrated,
							defaults: data.defaults,
							savedBuilds: [...savedBuilds, newBuild],
							currentBuildId: id,
						})
						return true
					}
					console.warn('Invalid build data:', data)
					return false
				} catch (e) {
					console.error('Import failed:', e)
					return false
				}
			},
		}),
		{
			name: 'build-storage',
			version: 5,
			storage: createDebouncedJSONStorage(() => localStorage, {
				delay: 400,
			}),
			migrate: (persistedState) => {
				const state = persistedState as Partial<BuildState>
				const defaults = {
					...initialDefaults,
					...state.defaults,
					art: { ...initialDefaults.art, ...state.defaults?.art },
					armor: {
						...initialDefaults.armor,
						...state.defaults?.armor,
					},
				}
				return {
					...state,
					build: state.build
						? normalizeBuildArtifacts(migrateBuild(state.build))
						: initialBuild,
					defaults,
					savedBuilds: (state.savedBuilds ?? []).map((saved) => ({
						...saved,
						build: normalizeBuildArtifacts(
							migrateBuild(saved.build)
						),
					})),
				} as BuildState
			},
			partialize: (state) => ({
				build: state.build,
				defaults: state.defaults,
				savedBuilds: state.savedBuilds,
				currentBuildId: state.currentBuildId,
			}),
		}
	)
)
