import { beforeEach, expect, test } from 'bun:test'

const memory = new Map<string, string>()

const localStorageMock = {
	getItem: (key: string) => memory.get(key) ?? null,
	setItem: (key: string, value: string) => {
		memory.set(key, value)
	},
	removeItem: (key: string) => {
		memory.delete(key)
	},
	clear: () => memory.clear(),
}

Object.defineProperty(globalThis, 'window', {
	configurable: true,
	value: { localStorage: localStorageMock },
})
Object.defineProperty(globalThis, 'localStorage', {
	configurable: true,
	value: localStorageMock,
})

const { useBuildStore } = await import('@/stores/useBuild.store')

Reflect.deleteProperty(globalThis, 'window')
Reflect.deleteProperty(globalThis, 'localStorage')

const state = () => useBuildStore.getState()

beforeEach(() => {
	memory.clear()
	useBuildStore.setState({
		build: {
			arts: [],
			boost: {
				'item.effects.effect_type.long_time_medicine': null,
				'item.effects.effect_type.mobility': null,
				'item.effects.effect_type.short_time_medicine': null,
				'item.effects.effect_type.protection': null,
				'item.effects.effect_type.healing': null,
				'item.effects.effect_type.accumulation': null,
			},
			armor: null,
			container: null,
			reaction: null,
		},
		savedBuilds: [],
		currentBuildId: null,
	})
})

test('loadBuild does not rewrite updatedAt when the active build is unchanged', () => {
	state().saveBuild('First')
	const first = state().currentBuildId as string
	state().saveBuild('Second')
	const second = state().currentBuildId as string

	const updatedAt = state().savedBuilds.find((b) => b.id === first)?.updatedAt
	state().loadBuild(first)
	state().loadBuild(second)
	state().loadBuild(first)

	expect(state().savedBuilds.find((b) => b.id === first)?.updatedAt).toBe(
		updatedAt
	)
})

test('switching builds still persists edits made to the active one', () => {
	state().saveBuild('First')
	const first = state().currentBuildId as string
	state().saveBuild('Second')
	const second = state().currentBuildId as string

	state().setArmor('armor-fixture', 10)
	state().loadBuild(first)

	const storedSecond = state().savedBuilds.find((b) => b.id === second)
	expect(storedSecond?.build.armor).toEqual({
		id: 'armor-fixture',
		level: 10,
	})
	expect(state().build.armor).toBeNull()

	state().loadBuild(second)
	expect(state().build.armor).toEqual({ id: 'armor-fixture', level: 10 })
})

test('replaceSavedBuild applies a pulled cloud copy without touching other builds', () => {
	state().saveBuild('Local')
	const id = state().currentBuildId as string
	state().saveBuild('Other')
	const otherId = state().currentBuildId as string

	const local = state().savedBuilds.find((b) => b.id === id)!
	state().replaceSavedBuild({
		...local,
		name: 'From cloud',
		updatedAt: 99,
	})

	expect(state().savedBuilds.find((b) => b.id === id)?.name).toBe(
		'From cloud'
	)
	expect(state().savedBuilds.find((b) => b.id === otherId)?.name).toBe(
		'Other'
	)
	expect(state().currentBuildId).toBe(otherId)
})

test('replaceSavedBuild updates the active draft when it is the same build', () => {
	state().saveBuild('Active')
	const id = state().currentBuildId as string
	const local = state().savedBuilds.find((b) => b.id === id)!

	state().replaceSavedBuild({
		...local,
		name: 'Cloud rename',
		build: { ...local.build, armor: { id: 'armor-cloud', level: 15 } },
	})

	expect(state().build.armor).toEqual({ id: 'armor-cloud', level: 15 })
	expect(state().savedBuilds[0].name).toBe('Cloud rename')
})

test('deleting the active build clears the draft and keeps the others', () => {
	state().saveBuild('One')
	state().saveBuild('Two')
	const second = state().currentBuildId as string

	state().deleteBuild(second)
	expect(state().savedBuilds).toHaveLength(1)
	expect(state().savedBuilds[0].name).toBe('One')
	expect(state().currentBuildId).toBeNull()
})
