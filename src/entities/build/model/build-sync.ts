import type { AxiosError } from 'axios'
import type { SavedBuild } from './build.store'

export const CLOUD_BUILD_LIMIT = 10

export type SyncBuildLike = SavedBuild & { revision: number }

export type SyncPresence = {
	revision: number
	signature: string
}

export type SyncConflict = 'remote' | 'deleted'

export type SyncState = {
	presence: Record<string, SyncPresence>
	conflicts: Record<string, SyncConflict>
	unlinked: Record<string, true>
}

export type SyncPort = {
	list: () => Promise<SyncBuildLike[]>
	put: (build: SavedBuild, revision: number | null) => Promise<SyncBuildLike>
	remove: (id: string, revision: number) => Promise<void>
}

export type SyncError =
	| 'network'
	| 'unauthorized'
	| 'limit'
	| 'conflict'
	| 'failed'

export type SyncOutcome = {
	state: SyncState
	error: SyncError | null
}

export function emptySyncState(): SyncState {
	return { presence: {}, conflicts: {}, unlinked: {} }
}

function stableStringify(value: unknown): string {
	if (Array.isArray(value)) {
		return `[${value.map(stableStringify).join(',')}]`
	}
	if (value && typeof value === 'object') {
		const entries = Object.entries(value as Record<string, unknown>)
			.filter(([, entry]) => entry !== undefined)
			.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
		return `{${entries
			.map(
				([key, entry]) =>
					`${JSON.stringify(key)}:${stableStringify(entry)}`
			)
			.join(',')}}`
	}
	const serialized = JSON.stringify(value)
	return serialized === undefined ? 'null' : serialized
}

export function buildSignature(
	build: Pick<
		SavedBuild,
		'name' | 'build' | 'defaults' | 'tags' | 'apiBuildId'
	>
): string {
	return stableStringify({
		name: build.name,
		build: build.build,
		defaults: build.defaults,
		tags: build.tags ?? [],
		apiBuildId: build.apiBuildId ?? null,
	})
}

export function syncErrorOf(error: unknown): SyncError {
	const response = (error as AxiosError<{ error?: string }>)?.response
	const code = response?.data?.error
	if (code === 'BUILD_SYNC_CONFLICT') return 'conflict'
	if (code === 'BUILD_SYNC_LIMIT') return 'limit'
	if (response?.status === 401 || response?.status === 403) {
		return 'unauthorized'
	}
	if (response?.status === 409) return 'conflict'
	return 'network'
}

export type MergePlan = {
	pulls: SyncBuildLike[]
	state: SyncState
}

/**
 * Reconciles the cloud snapshot with local builds.
 *
 * Only builds with an existing sync link are reconciled; a build that was
 * never explicitly synced is never uploaded automatically. A remote revision
 * newer than the last synced one is pulled when the local copy is untouched;
 * otherwise it becomes a conflict. A vanished remote record unlinks an
 * untouched local copy and surfaces as a `deleted` conflict when the local
 * copy has unsynced edits, so edits are never dropped silently.
 */
export function planRemoteMerge({
	localBuilds,
	remoteBuilds,
	state,
}: {
	localBuilds: SavedBuild[]
	remoteBuilds: SyncBuildLike[]
	state: SyncState
}): MergePlan {
	const local = new Map(localBuilds.map((build) => [build.id, build]))
	const remote = new Map(remoteBuilds.map((build) => [build.id, build]))
	const presence: Record<string, SyncPresence> = {}
	const conflicts: Record<string, SyncConflict> = {}
	const unlinked: Record<string, true> = { ...state.unlinked }
	const pulls: SyncBuildLike[] = []

	for (const [id, previous] of Object.entries(state.presence)) {
		const localBuild = local.get(id)
		if (!localBuild) continue

		const remoteBuild = remote.get(id)
		const localSignature = buildSignature(localBuild)
		const hadConflict = state.conflicts[id]

		if (!remoteBuild) {
			if (
				localSignature !== previous.signature ||
				hadConflict === 'deleted'
			) {
				conflicts[id] = 'deleted'
			}
			continue
		}

		if (remoteBuild.revision === previous.revision) {
			presence[id] = previous
			if (
				hadConflict === 'remote' &&
				localSignature !== previous.signature
			) {
				conflicts[id] = 'remote'
			}
			continue
		}

		if (localSignature === previous.signature) {
			pulls.push(remoteBuild)
			presence[id] = {
				revision: remoteBuild.revision,
				signature: buildSignature(remoteBuild),
			}
		} else {
			presence[id] = previous
			conflicts[id] = 'remote'
		}
	}

	// A cloud record matching a local build id but missing from the link
	// bucket means the bookkeeping was lost (e.g. storage reset). It is still
	// the same build by uuid, so link it without ever overwriting local edits:
	// divergence surfaces as a conflict the user resolves explicitly.
	for (const [id, remoteBuild] of remote) {
		if (presence[id] || unlinked[id]) continue
		const localBuild = local.get(id)
		if (!localBuild) continue

		const remoteSignature = buildSignature(remoteBuild)
		presence[id] = {
			revision: remoteBuild.revision,
			signature: remoteSignature,
		}
		if (buildSignature(localBuild) !== remoteSignature) {
			conflicts[id] = 'remote'
		}
	}

	return { pulls, state: { presence, conflicts, unlinked } }
}

/** Local builds whose content changed after the last successful sync. */
export function pendingSyncIds(
	localBuilds: SavedBuild[],
	state: SyncState
): string[] {
	return localBuilds
		.filter((build) => {
			const presence = state.presence[build.id]
			if (
				!presence ||
				state.conflicts[build.id] ||
				state.unlinked[build.id]
			)
				return false
			return buildSignature(build) !== presence.signature
		})
		.map((build) => build.id)
}

/**
 * Local builds that should be uploaded automatically: the first unlinked
 * builds, bounded by the remaining cloud slots. Never touches builds that are
 * already linked or have an unresolved conflict.
 */
export function autoSyncIds({
	localBuilds,
	state,
	remoteCount,
	limit = CLOUD_BUILD_LIMIT,
}: {
	localBuilds: SavedBuild[]
	state: SyncState
	remoteCount: number
	limit?: number
}): string[] {
	const remaining = Math.max(0, limit - remoteCount)
	if (remaining === 0) return []
	return localBuilds
		.filter(
			(build) =>
				!state.presence[build.id] &&
				!state.conflicts[build.id] &&
				!state.unlinked[build.id]
		)
		.slice(0, remaining)
		.map((build) => build.id)
}

/** Remote records with no local counterpart, offered for explicit download. */
export function cloudOnlyBuilds<T extends { id: string }>(
	localBuilds: SavedBuild[],
	remoteBuilds: T[]
): T[] {
	const localIds = new Set(localBuilds.map((build) => build.id))
	return remoteBuilds.filter((build) => !localIds.has(build.id))
}

export async function fetchSyncState(
	port: SyncPort,
	localBuilds:
		| SavedBuild[]
		| (() => { localBuilds: SavedBuild[]; state: SyncState }),
	state: SyncState = emptySyncState()
): Promise<{
	outcome: SyncOutcome
	pulls: SyncBuildLike[]
	remote: SyncBuildLike[]
}> {
	let remote: SyncBuildLike[]
	try {
		remote = await port.list()
	} catch (error) {
		return {
			outcome: {
				state:
					typeof localBuilds === 'function'
						? localBuilds().state
						: state,
				error: syncErrorOf(error),
			},
			pulls: [],
			remote: [],
		}
	}

	const current =
		typeof localBuilds === 'function'
			? localBuilds()
			: { localBuilds, state }
	const plan = planRemoteMerge({ ...current, remoteBuilds: remote })
	return {
		outcome: { state: plan.state, error: null },
		pulls: plan.pulls,
		remote,
	}
}

export async function pushBuild(
	port: SyncPort,
	state: SyncState,
	localBuild: SavedBuild
): Promise<{ outcome: SyncOutcome; saved: SyncBuildLike | null }> {
	const presence = state.presence[localBuild.id]
	const conflict = state.conflicts[localBuild.id]
	const revision =
		!presence || conflict === 'deleted' ? null : presence.revision

	try {
		const saved = await port.put(localBuild, revision)
		return {
			outcome: {
				state: {
					presence: {
						...state.presence,
						[saved.id]: {
							revision: saved.revision,
							// Track what this device sent, so a server-side
							// echo that differs cannot retrigger auto-push.
							signature: buildSignature(localBuild),
						},
					},
					conflicts: withoutKey(state.conflicts, saved.id),
					unlinked: withoutKey(state.unlinked, saved.id),
				},
				error: null,
			},
			saved,
		}
	} catch (error) {
		const code = syncErrorOf(error)
		return {
			outcome: {
				state: {
					presence: state.presence,
					unlinked: state.unlinked,
					conflicts:
						code === 'conflict'
							? {
									...state.conflicts,
									[localBuild.id]:
										conflict === 'deleted'
											? 'deleted'
											: 'remote',
								}
							: state.conflicts,
				},
				error: code,
			},
			saved: null,
		}
	}
}

export async function unsyncBuild(
	port: SyncPort,
	state: SyncState,
	id: string
): Promise<SyncOutcome> {
	const presence = state.presence[id]
	if (!presence) {
		return {
			state: {
				presence: state.presence,
				conflicts: withoutKey(state.conflicts, id),
				unlinked: { ...state.unlinked, [id]: true },
			},
			error: null,
		}
	}

	try {
		await port.remove(id, presence.revision)
	} catch (error) {
		// Contract: deleting an absent record is idempotent. Any other failure
		// keeps the local copy linked so the action stays repeatable.
		if ((error as AxiosError)?.response?.status !== 404) {
			return { state, error: syncErrorOf(error) }
		}
	}

	return {
		state: {
			presence: withoutKey(state.presence, id),
			conflicts: withoutKey(state.conflicts, id),
			unlinked: { ...state.unlinked, [id]: true },
		},
		error: null,
	}
}

export async function resolveConflict(
	port: SyncPort,
	state: SyncState,
	id: string,
	choice: 'local' | 'remote' | 'unlink',
	localBuild: SavedBuild | undefined,
	remoteBuild: SyncBuildLike | undefined
): Promise<{ outcome: SyncOutcome; applied: SyncBuildLike | null }> {
	if (choice === 'unlink') {
		return {
			outcome: {
				state: {
					presence: withoutKey(state.presence, id),
					conflicts: withoutKey(state.conflicts, id),
					unlinked: { ...state.unlinked, [id]: true },
				},
				error: null,
			},
			applied: null,
		}
	}

	if (choice === 'remote') {
		if (!remoteBuild) {
			return { outcome: { state, error: 'conflict' }, applied: null }
		}
		// Taking the cloud copy also adopts its revision, so later edits push
		// against the current server state.
		return {
			outcome: {
				state: {
					presence: {
						...state.presence,
						[id]: {
							revision: remoteBuild.revision,
							signature: buildSignature(remoteBuild),
						},
					},
					conflicts: withoutKey(state.conflicts, id),
					unlinked: withoutKey(state.unlinked, id),
				},
				error: null,
			},
			applied: remoteBuild,
		}
	}

	if (!localBuild) {
		return { outcome: { state, error: 'conflict' }, applied: null }
	}

	// Keeping the local copy re-creates a remotely deleted record (revision
	// null) and otherwise overwrites the current cloud revision, which the
	// caller resolves right before this call.
	const revision =
		state.conflicts[id] === 'deleted'
			? null
			: (remoteBuild?.revision ?? state.presence[id]?.revision ?? null)

	try {
		const saved = await port.put(localBuild, revision)
		return {
			outcome: {
				state: {
					presence: {
						...state.presence,
						[saved.id]: {
							revision: saved.revision,
							signature: buildSignature(localBuild),
						},
					},
					conflicts: withoutKey(state.conflicts, saved.id),
					unlinked: withoutKey(state.unlinked, saved.id),
				},
				error: null,
			},
			applied: saved,
		}
	} catch (error) {
		return { outcome: { state, error: syncErrorOf(error) }, applied: null }
	}
}

function withoutKey<T>(record: Record<string, T>, key: string) {
	if (!(key in record)) return record
	const next = { ...record }
	delete next[key]
	return next
}
