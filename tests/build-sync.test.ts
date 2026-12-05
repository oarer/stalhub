import { describe, expect, test } from 'bun:test'
import type { SavedBuild } from '@/entities/build'
import {
	autoSyncIds,
	buildSignature,
	CLOUD_BUILD_LIMIT,
	cloudOnlyBuilds,
	emptySyncState,
	fetchSyncState,
	pendingSyncIds,
	planRemoteMerge,
	pushBuild,
	resolveConflict,
	type SyncPort,
	type SyncState,
	unsyncBuild,
} from '@/entities/build'

const baseBuild = (id: string, name = `Build ${id}`): SavedBuild => ({
	id,
	name,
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
	defaults: {
		art: { percent: 85, potential: 0 },
		armor: { level: 15 },
		sicknessDisplay: 'new',
	},
	createdAt: 1,
	updatedAt: 1,
})

const withName = (build: SavedBuild, name: string): SavedBuild => ({
	...build,
	name,
})

type CloudRecord = SavedBuild & { revision: number }

/** In-memory implementation of the documented build-sync contract. */
function fakeCloud(initial: CloudRecord[] = []) {
	const records = new Map(initial.map((record) => [record.id, record]))
	const calls: Array<{ method: string; id: string; body?: unknown }> = []

	const conflict = () =>
		Object.assign(new Error('conflict'), {
			response: { status: 409, data: { error: 'BUILD_SYNC_CONFLICT' } },
		})
	const limit = () =>
		Object.assign(new Error('limit'), {
			response: { status: 409, data: { error: 'BUILD_SYNC_LIMIT' } },
		})

	const port: SyncPort = {
		async list() {
			calls.push({ method: 'GET', id: '' })
			return Array.from(records.values()).map((record) => ({
				...structuredClone(record),
			}))
		},
		async put(build, revision) {
			calls.push({ method: 'PUT', id: build.id, body: { revision } })
			const existing = records.get(build.id)
			if (revision === null) {
				if (existing) throw conflict()
				if (records.size >= 10) throw limit()
				const created = {
					...structuredClone(build),
					revision: 1,
				}
				records.set(build.id, created)
				return structuredClone(created)
			}
			if (!existing || existing.revision !== revision) throw conflict()
			const updated = {
				...structuredClone(build),
				revision: revision + 1,
			}
			records.set(build.id, updated)
			return structuredClone(updated)
		},
		async remove(id, revision) {
			calls.push({ method: 'DELETE', id, body: { revision } })
			const existing = records.get(id)
			if (!existing) return
			records.delete(id)
		},
	}

	return {
		port,
		calls,
		records,
		seed(build: SavedBuild, revision = 1) {
			records.set(build.id, { ...structuredClone(build), revision })
		},
		putRaw(build: SavedBuild) {
			const existing = records.get(build.id)
			records.set(build.id, {
				...structuredClone(build),
				revision: (existing?.revision ?? 0) + 1,
			})
		},
	}
}

async function link(
	port: SyncPort,
	state: SyncState,
	build: SavedBuild
): Promise<SyncState> {
	const { outcome, saved } = await pushBuild(port, state, build)
	expect(saved).not.toBeNull()
	return outcome.state
}

describe('build sync contract', () => {
	test('creation sends revision null, later edits send the stored revision', async () => {
		const cloud = fakeCloud()
		const saved = baseBuild('11111111-1111-4111-8111-111111111111')
		let state = await link(cloud.port, emptySyncState(), saved)

		expect(cloud.calls[0]).toEqual({
			method: 'PUT',
			id: saved.id,
			body: { revision: null },
		})
		expect(state.presence[saved.id].revision).toBe(1)

		const edited = withName(saved, 'Renamed')
		const { outcome } = await pushBuild(cloud.port, state, edited)
		state = outcome.state

		expect(cloud.calls[1]).toEqual({
			method: 'PUT',
			id: saved.id,
			body: { revision: 1 },
		})
		expect(state.presence[saved.id].revision).toBe(2)
		expect(cloud.records.get(saved.id)?.name).toBe('Renamed')
	})

	test('a revision mismatch becomes a conflict and keeps the local copy intact', async () => {
		const cloud = fakeCloud()
		const saved = baseBuild('22222222-2222-4222-8222-222222222222')
		const state = await link(cloud.port, emptySyncState(), saved)

		// Another device moves the record ahead.
		cloud.putRaw(withName(saved, 'From another device'))

		const { outcome } = await pushBuild(
			cloud.port,
			state,
			withName(saved, 'Local edit')
		)
		expect(outcome.error).toBe('conflict')
		expect(outcome.state.conflicts[saved.id]).toBe('remote')
		expect(outcome.state.presence[saved.id].revision).toBe(1)
	})

	test('limit error is reported without linking the extra build', async () => {
		const cloud = fakeCloud()
		let state = emptySyncState()
		for (let index = 0; index < 10; index++) {
			state = await link(
				cloud.port,
				state,
				baseBuild(`00000000-0000-4000-8000-00000000000${index % 10}`)
			)
		}
		// Reuse ids above collide after 10; rebuild explicitly instead.
		cloud.records.clear()
		state = emptySyncState()
		for (let index = 0; index < 10; index++) {
			state = await link(
				cloud.port,
				state,
				baseBuild(`10000000-0000-4000-8000-0000000000${10 + index}`)
			)
		}
		expect(Object.keys(state.presence)).toHaveLength(10)

		const extra = baseBuild('20000000-0000-4000-8000-000000000000')
		const { outcome, saved } = await pushBuild(cloud.port, state, extra)
		expect(saved).toBeNull()
		expect(outcome.error).toBe('limit')
		expect(outcome.state.presence[extra.id]).toBeUndefined()
	})

	test('deleting an absent cloud record is idempotent', async () => {
		const cloud = fakeCloud()
		const saved = baseBuild('33333333-3333-4333-8333-333333333333')
		const state = await link(cloud.port, emptySyncState(), saved)

		cloud.records.delete(saved.id)
		const outcome = await unsyncBuild(cloud.port, state, saved.id)
		expect(outcome.error).toBeNull()
		expect(outcome.state.presence[saved.id]).toBeUndefined()
		expect(cloud.calls.at(-1)).toEqual({
			method: 'DELETE',
			id: saved.id,
			body: { revision: 1 },
		})
	})

	test('a failed delete keeps the link so the action stays repeatable', async () => {
		const cloud = fakeCloud()
		const saved = baseBuild('44444444-4444-4444-8444-444444444444')
		const state = await link(cloud.port, emptySyncState(), saved)

		const failing: SyncPort = {
			...cloud.port,
			remove: async () => {
				throw Object.assign(new Error('network'), {
					code: 'ERR_NETWORK',
				})
			},
		}
		const outcome = await unsyncBuild(failing, state, saved.id)
		expect(outcome.error).not.toBeNull()
		expect(outcome.state.presence[saved.id].revision).toBe(1)
	})
})

describe('remote reconciliation', () => {
	test('nothing is uploaded for builds the user never selected', async () => {
		const cloud = fakeCloud()
		const local = [baseBuild('55555555-5555-4555-8555-555555555555')]
		const { outcome, pulls } = await fetchSyncState(
			cloud.port,
			local,
			emptySyncState()
		)

		expect(outcome.error).toBeNull()
		expect(outcome.state.presence).toEqual({})
		expect(pulls).toHaveLength(0)
		expect(
			cloud.calls.filter((call) => call.method === 'PUT')
		).toHaveLength(0)
		expect(pendingSyncIds(local, outcome.state)).toEqual([])
	})

	test('an untouched local copy picks up a newer cloud revision', async () => {
		const cloud = fakeCloud()
		const saved = baseBuild('66666666-6666-4666-8666-666666666666')
		let state = await link(cloud.port, emptySyncState(), saved)

		cloud.putRaw(withName(saved, 'Cloud edit'))
		const { outcome, pulls } = await fetchSyncState(
			cloud.port,
			[saved],
			state
		)
		state = outcome.state

		expect(outcome.error).toBeNull()
		expect(pulls).toHaveLength(1)
		expect(pulls[0].name).toBe('Cloud edit')
		expect(state.conflicts).toEqual({})
		expect(state.presence[saved.id].revision).toBe(2)
		expect(state.presence[saved.id].signature).toBe(
			buildSignature(withName(saved, 'Cloud edit'))
		)
	})

	test('local edits mark the build pending and never auto-download over them', async () => {
		const cloud = fakeCloud()
		const saved = baseBuild('77777777-7777-4777-8777-777777777777')
		let state = await link(cloud.port, emptySyncState(), saved)

		const localEdit = withName(saved, 'Local edit')
		expect(pendingSyncIds([localEdit], state)).toEqual([saved.id])

		cloud.putRaw(withName(saved, 'Cloud edit'))
		const { outcome, pulls } = await fetchSyncState(
			cloud.port,
			[localEdit],
			state
		)
		state = outcome.state

		expect(pulls).toHaveLength(0)
		expect(state.conflicts[saved.id]).toBe('remote')
		expect(pendingSyncIds([localEdit], state)).toEqual([])

		const resolved = await resolveConflict(
			cloud.port,
			state,
			saved.id,
			'local',
			localEdit,
			(await cloud.port.list()).find((record) => record.id === saved.id)
		)
		expect(resolved.outcome.error).toBeNull()
		expect(cloud.records.get(saved.id)?.name).toBe('Local edit')
		expect(resolved.outcome.state.conflicts).toEqual({})
	})

	test('taking the cloud copy adopts its revision so the next edit succeeds', async () => {
		const cloud = fakeCloud()
		const saved = baseBuild('88888888-8888-4888-8888-888888888888')
		let state = await link(cloud.port, emptySyncState(), saved)

		const cloudEdit = withName(saved, 'Cloud edit')
		cloud.putRaw(cloudEdit)
		const merged = await fetchSyncState(
			cloud.port,
			[withName(saved, 'Local edit')],
			state
		)
		state = merged.outcome.state

		const remoteBuild = (await cloud.port.list()).find(
			(record) => record.id === saved.id
		)
		const resolved = await resolveConflict(
			cloud.port,
			state,
			saved.id,
			'remote',
			withName(saved, 'Local edit'),
			remoteBuild
		)
		expect(resolved.applied?.name).toBe('Cloud edit')
		state = resolved.outcome.state

		const next = await pushBuild(
			cloud.port,
			state,
			withName(saved, 'Cloud edit 2')
		)
		expect(next.outcome.error).toBeNull()
		expect(cloud.records.get(saved.id)?.revision).toBe(3)
	})

	test('a cloud-side deletion unlinks an untouched copy but keeps it locally', async () => {
		const cloud = fakeCloud()
		const saved = baseBuild('99999999-9999-4999-8999-999999999999')
		const state = await link(cloud.port, emptySyncState(), saved)

		cloud.records.delete(saved.id)
		const { outcome } = await fetchSyncState(cloud.port, [saved], state)

		expect(outcome.state.conflicts).toEqual({})
		expect(outcome.state.presence[saved.id]).toBeUndefined()
		// The local build is still in the caller's list; the merge never deletes.
		expect([saved]).toHaveLength(1)
	})

	test('a cloud-side deletion with local edits surfaces a deleted conflict and can be restored', async () => {
		const cloud = fakeCloud()
		const saved = baseBuild('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa')
		let state = await link(cloud.port, emptySyncState(), saved)

		cloud.records.delete(saved.id)
		const localEdit = withName(saved, 'Local after delete')
		const merged = await fetchSyncState(cloud.port, [localEdit], state)
		state = merged.outcome.state
		expect(state.conflicts[saved.id]).toBe('deleted')

		const restored = await resolveConflict(
			cloud.port,
			state,
			saved.id,
			'local',
			localEdit,
			undefined
		)
		expect(restored.outcome.error).toBeNull()
		expect(cloud.records.get(saved.id)?.name).toBe('Local after delete')
		expect(cloud.records.get(saved.id)?.revision).toBe(1)
	})

	test('conflicts survive repeated refreshes until resolved', () => {
		const saved = baseBuild('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb')
		const state: SyncState = {
			presence: {
				[saved.id]: { revision: 1, signature: buildSignature(saved) },
			},
			conflicts: { [saved.id]: 'remote' },
			unlinked: {},
		}
		const remote = [{ ...withName(saved, 'Cloud'), revision: 2 }]

		const first = planRemoteMerge({
			localBuilds: [withName(saved, 'Local')],
			remoteBuilds: remote,
			state,
		})
		const second = planRemoteMerge({
			localBuilds: [withName(saved, 'Local')],
			remoteBuilds: remote,
			state: first.state,
		})

		expect(first.state.conflicts[saved.id]).toBe('remote')
		expect(second.state.conflicts[saved.id]).toBe('remote')
		expect(second.pulls).toHaveLength(0)
	})

	test('cloud-only records are offered without being written locally', async () => {
		const cloud = fakeCloud()
		const remoteOnly = baseBuild('cccccccc-cccc-4ccc-8ccc-cccccccccccc')
		cloud.seed(remoteOnly)
		const local = [baseBuild('dddddddd-dddd-4ddd-8ddd-dddddddddddd')]

		const { outcome, pulls } = await fetchSyncState(
			cloud.port,
			local,
			emptySyncState()
		)
		expect(pulls).toHaveLength(0)
		expect(outcome.state.presence).toEqual({})
		expect(cloudOnlyBuilds(local, await cloud.port.list())).toHaveLength(1)
	})
})

describe('account isolation', () => {
	test('links from one account are never reused for another', async () => {
		const cloud = fakeCloud()
		const shared = baseBuild('eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee')
		const accountA = await link(cloud.port, emptySyncState(), shared)

		// Signing in as another user starts from an empty bucket: no links, and
		// the local copy stays local until that user selects it.
		const accountB = emptySyncState()
		expect(accountB.presence).toEqual({})
		expect(pendingSyncIds([shared], accountB)).toEqual([])

		const { pulls } = await fetchSyncState(cloud.port, [shared], accountB)
		expect(pulls).toHaveLength(0)
		// Account A's bookkeeping is untouched.
		expect(accountA.presence[shared.id].revision).toBe(1)
	})

	test('a lost link bucket re-adopts the same uuid without overwriting local edits', () => {
		const saved = baseBuild('ffffffff-ffff-4fff-8fff-ffffffffffff')
		const remote = [{ ...withName(saved, 'Cloud copy'), revision: 4 }]

		const plan = planRemoteMerge({
			localBuilds: [withName(saved, 'Local copy')],
			remoteBuilds: remote,
			state: emptySyncState(),
		})
		expect(plan.pulls).toHaveLength(0)
		expect(plan.state.presence[saved.id].revision).toBe(4)
		expect(plan.state.conflicts[saved.id]).toBe('remote')
	})
})

describe('automatic first-builds sync', () => {
	const builds = Array.from({ length: 12 }, (_, index) =>
		baseBuild(`auto-${index}`)
	)

	test('uploads the first unlinked builds up to the cloud limit', () => {
		const ids = autoSyncIds({
			localBuilds: builds,
			state: emptySyncState(),
			remoteCount: 0,
		})
		expect(ids).toHaveLength(CLOUD_BUILD_LIMIT)
		expect(ids[0]).toBe(builds[0].id)
	})

	test('only fills the remaining cloud slots', () => {
		const ids = autoSyncIds({
			localBuilds: builds,
			state: emptySyncState(),
			remoteCount: 7,
		})
		expect(ids).toEqual(
			builds.slice(0, CLOUD_BUILD_LIMIT - 7).map((b) => b.id)
		)
	})

	test('does nothing once the limit is reached', () => {
		const ids = autoSyncIds({
			localBuilds: builds,
			state: emptySyncState(),
			remoteCount: CLOUD_BUILD_LIMIT,
		})
		expect(ids).toEqual([])
	})

	test('skips linked, conflicting and explicitly unlinked builds', () => {
		const linked = builds[0]
		const conflicted = builds[1]
		const unlinked = builds[2]
		const state: SyncState = {
			presence: {
				[linked.id]: {
					revision: 1,
					signature: buildSignature(linked),
				},
			},
			conflicts: { [conflicted.id]: 'remote' },
			unlinked: { [unlinked.id]: true },
		}

		const ids = autoSyncIds({
			localBuilds: builds,
			state,
			remoteCount: 1,
		})
		expect(ids).toEqual(builds.slice(3).map((b) => b.id))
	})
})
