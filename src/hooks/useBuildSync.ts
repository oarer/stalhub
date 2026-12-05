'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
	autoSyncIds,
	buildSignature,
	buildSyncService,
	CLOUD_BUILD_LIMIT,
	cloudOnlyBuilds,
	emptySyncState,
	fetchSyncState,
	pendingSyncIds,
	pushBuild,
	resolveConflict,
	type SavedBuild,
	type SyncBuild,
	type SyncBuildLike,
	type SyncError,
	type SyncPort,
	type SyncPresence,
	type SyncState,
	unsyncBuild,
	useBuildStore,
	useBuildSyncStore,
} from '@/entities/build'
import { useAuthStore } from '@/entities/session'

const FOCUS_THROTTLE_MS = 30_000
const PUSH_DEBOUNCE_MS = 1_200
const AUTO_REFRESH_MS = 90_000

const pushesInFlight = new Set<string>()

export type SyncStatus = 'idle' | 'loading' | 'syncing' | 'error' | 'conflict'

export type BuildSyncApi = {
	authenticated: boolean
	status: SyncStatus
	error: SyncError | null
	remote: SyncBuild[]
	cloudOnly: SyncBuild[]
	conflicts: Record<string, 'remote' | 'deleted'>
	links: Record<string, SyncPresence>
	isLinked: (id: string) => boolean
	isPending: (id: string) => boolean
	refresh: () => Promise<void>
	linkBuild: (id: string) => Promise<boolean>
	unlinkBuild: (id: string) => Promise<boolean>
	openCloudBuild: (build: SyncBuild) => void
	resolve: (
		id: string,
		choice: 'local' | 'remote' | 'unlink'
	) => Promise<boolean>
}

export const browserSyncPort: SyncPort = {
	list: () => buildSyncService.list(),
	put: (build, revision) => buildSyncService.put(build, revision),
	remove: (id, revision) => buildSyncService.remove(id, revision),
}

export function toSavedBuild(build: SyncBuildLike): SavedBuild {
	const { revision: _revision, ...saved } = build
	return saved
}

export function useBuildSync(
	port: SyncPort = browserSyncPort,
	options: { autoRefresh?: boolean } = {}
): BuildSyncApi {
	const userId = useAuthStore((state) => state.user?.id ?? null)
	const savedBuilds = useBuildStore((state) => state.savedBuilds)
	const replaceSavedBuild = useBuildStore((state) => state.replaceSavedBuild)
	const accounts = useBuildSyncStore((state) => state.accounts)
	const updateAccount = useBuildSyncStore((state) => state.updateAccount)

	const [snapshot, setSnapshot] = useState<{
		userId: number | null
		builds: SyncBuild[]
	}>({ userId: null, builds: [] })
	const remote = useMemo(
		() => (snapshot.userId === userId ? snapshot.builds : []),
		[snapshot, userId]
	)
	const setRemote = useCallback(
		(next: SyncBuild[] | ((builds: SyncBuild[]) => SyncBuild[])) => {
			setSnapshot((current) => ({
				userId,
				builds:
					typeof next === 'function'
						? next(current.userId === userId ? current.builds : [])
						: next,
			}))
		},
		[userId]
	)
	const [status, setStatus] = useState<SyncStatus>('idle')
	const [error, setError] = useState<SyncError | null>(null)

	const accountKey = userId === null ? null : String(userId)
	const account = accountKey ? accounts[accountKey] : undefined
	const state = useMemo<SyncState>(
		() =>
			accountKey
				? {
						presence: account?.links ?? {},
						conflicts: account?.conflicts ?? {},
						unlinked: account?.unlinked ?? {},
					}
				: emptySyncState(),
		[account?.conflicts, account?.links, account?.unlinked, accountKey]
	)

	const stateRef = useRef(state)
	stateRef.current = state
	const buildsRef = useRef(savedBuilds)
	buildsRef.current = savedBuilds
	const remoteRef = useRef(remote)
	remoteRef.current = remote
	const inFlight = useRef(new Set<number>())
	const lastFocusAt = useRef(0)

	const commit = useCallback(
		(next: SyncState) => {
			if (!accountKey) return
			stateRef.current = next
			updateAccount(Number(accountKey), {
				links: next.presence,
				conflicts: next.conflicts,
				unlinked: next.unlinked,
			})
		},
		[accountKey, updateAccount]
	)

	const applyPulls = useCallback(
		(pulls: SyncBuildLike[]) => {
			for (const pull of pulls) replaceSavedBuild(toSavedBuild(pull))
		},
		[replaceSavedBuild]
	)

	const runRefresh = useCallback(async () => {
		if (userId === null || inFlight.current.has(userId)) return

		inFlight.current.add(userId)
		setStatus('loading')
		try {
			const {
				outcome,
				pulls,
				remote: remoteBuilds,
			} = await fetchSyncState(port, () => ({
				localBuilds: useBuildStore.getState().savedBuilds,
				state: stateRef.current,
			}))
			if (useAuthStore.getState().user?.id !== userId) return

			applyPulls(pulls)
			commit(outcome.state)
			setRemote(remoteBuilds)
			setError(outcome.error)
			setStatus(
				outcome.error
					? 'error'
					: Object.keys(outcome.state.conflicts).length > 0
						? 'conflict'
						: 'idle'
			)
		} finally {
			inFlight.current.delete(userId)
		}
	}, [applyPulls, commit, port, setRemote, userId])

	useEffect(() => {
		if (userId === null) {
			setStatus('idle')
			setError(null)
			setRemote([])
			return
		}
		void runRefresh()
	}, [runRefresh, userId, setRemote])

	const syncOne = useCallback(
		async (build: SavedBuild) => {
			if (userId === null || pushesInFlight.has(build.id)) return false

			pushesInFlight.add(build.id)
			setStatus('syncing')
			try {
				const { outcome, saved } = await pushBuild(
					port,
					stateRef.current,
					build
				)
				if (useAuthStore.getState().user?.id !== userId) return false

				commit(outcome.state)
				setError(outcome.error)
				setStatus(
					outcome.error
						? outcome.error === 'conflict'
							? 'conflict'
							: 'error'
						: 'idle'
				)
				if (saved) {
					setRemote((current) =>
						current.some((item) => item.id === saved.id)
							? current.map((item) =>
									item.id === saved.id ? saved : item
								)
							: [...current, saved]
					)
				}

				if (outcome.error === 'conflict') await runRefresh()
				return !outcome.error
			} finally {
				pushesInFlight.delete(build.id)
			}
		},
		[commit, port, runRefresh, userId, setRemote]
	)

	const linkBuild = useCallback(
		async (id: string) => {
			const build = buildsRef.current.find((item) => item.id === id)
			if (!build) return false
			return syncOne(build)
		},
		[syncOne]
	)

	const unlinkBuild = useCallback(
		async (id: string) => {
			if (userId === null) return false

			setStatus('syncing')
			const outcome = await unsyncBuild(port, stateRef.current, id)
			if (useAuthStore.getState().user?.id !== userId) return false

			commit(outcome.state)
			setError(outcome.error)
			if (outcome.error) {
				setStatus('error')
				return false
			}
			setRemote((current) => current.filter((build) => build.id !== id))
			setStatus('idle')
			return true
		},
		[commit, port, userId, setRemote]
	)

	const resolve = useCallback(
		async (id: string, choice: 'local' | 'remote' | 'unlink') => {
			if (userId === null) return false

			const localBuild = buildsRef.current.find(
				(build) => build.id === id
			)
			const remoteBuild = remoteRef.current.find(
				(build) => build.id === id
			)

			setStatus('syncing')
			const { outcome, applied } = await resolveConflict(
				port,
				stateRef.current,
				id,
				choice,
				localBuild,
				remoteBuild
			)
			if (useAuthStore.getState().user?.id !== userId) return false

			commit(outcome.state)
			setError(outcome.error)
			if (applied) {
				replaceSavedBuild(toSavedBuild(applied))
				setRemote((current) => {
					const others = current.filter((build) => build.id !== id)
					return [...others, applied]
				})
			}
			if (choice === 'unlink') {
				setRemote((current) =>
					current.filter((build) => build.id !== id)
				)
			}
			setStatus(
				outcome.error
					? outcome.error === 'conflict'
						? 'conflict'
						: 'error'
					: Object.keys(outcome.state.conflicts).length > 0
						? 'conflict'
						: 'idle'
			)
			if (outcome.error === 'conflict') await runRefresh()
			return !outcome.error
		},
		[commit, port, replaceSavedBuild, runRefresh, userId, setRemote]
	)

	useEffect(() => {
		if (userId === null || !pendingSyncIds(savedBuilds, state).length)
			return
		const timer = setTimeout(() => {
			void (async () => {
				for (const id of pendingSyncIds(
					useBuildStore.getState().savedBuilds,
					stateRef.current
				)) {
					if (useAuthStore.getState().user?.id !== userId) return
					const build = useBuildStore
						.getState()
						.savedBuilds.find((item) => item.id === id)
					if (build) await syncOne(build)
				}
			})()
		}, PUSH_DEBOUNCE_MS)
		return () => clearTimeout(timer)
	}, [savedBuilds, state, syncOne, userId])

	useEffect(() => {
		if (userId === null || status === 'loading' || status === 'error')
			return

		const ids = autoSyncIds({
			localBuilds: savedBuilds,
			state,
			remoteCount: remote.length,
			limit: CLOUD_BUILD_LIMIT,
		})
		if (ids.length === 0) return

		const timer = setTimeout(() => {
			void (async () => {
				for (const id of ids) {
					if (useAuthStore.getState().user?.id !== userId) return
					const build = useBuildStore
						.getState()
						.savedBuilds.find((item) => item.id === id)
					if (build) await syncOne(build)
				}
			})()
		}, PUSH_DEBOUNCE_MS)
		return () => clearTimeout(timer)
	}, [remote.length, savedBuilds, state, status, syncOne, userId])

	useEffect(() => {
		if (userId === null || options.autoRefresh === false) return

		const onFocus = () => {
			const now = Date.now()
			if (now - lastFocusAt.current < FOCUS_THROTTLE_MS) return
			lastFocusAt.current = now
			void runRefresh()
		}
		const onVisible = () => {
			if (document.visibilityState === 'visible') onFocus()
		}
		const timer = setInterval(() => {
			if (document.visibilityState === 'visible') void runRefresh()
		}, AUTO_REFRESH_MS)

		window.addEventListener('focus', onFocus)
		document.addEventListener('visibilitychange', onVisible)
		return () => {
			window.removeEventListener('focus', onFocus)
			document.removeEventListener('visibilitychange', onVisible)
			clearInterval(timer)
		}
	}, [options.autoRefresh, runRefresh, userId])

	const conflictIds = useMemo(
		() => new Set(Object.keys(state.conflicts)),
		[state.conflicts]
	)
	const isLinked = useCallback(
		(id: string) => Boolean(state.presence[id]) || conflictIds.has(id),
		[conflictIds, state.presence]
	)
	const isPending = useCallback(
		(id: string) => {
			if (conflictIds.has(id)) return true
			const presence = state.presence[id]
			const localBuild = savedBuilds.find((build) => build.id === id)
			if (!presence || !localBuild) return false
			return buildSignature(localBuild) !== presence.signature
		},
		[conflictIds, savedBuilds, state.presence]
	)

	const cloudOnly = useMemo(
		() => (userId === null ? [] : cloudOnlyBuilds(savedBuilds, remote)),
		[remote, savedBuilds, userId]
	)

	const openCloudBuild = useCallback(
		(build: SyncBuild) => replaceSavedBuild(toSavedBuild(build)),
		[replaceSavedBuild]
	)

	return {
		authenticated: userId !== null,
		status,
		error,
		remote,
		cloudOnly,
		conflicts: state.conflicts,
		links: state.presence,
		isLinked,
		isPending,
		refresh: runRefresh,
		linkBuild,
		unlinkBuild,
		openCloudBuild,
		resolve,
	}
}
