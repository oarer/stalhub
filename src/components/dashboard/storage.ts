'use client'

import { type Dispatch, type SetStateAction, useEffect, useState } from 'react'
import { DEFAULT_SPACES_STATE, SPACES_STORAGE_KEY } from './config'
import type { Space, SpacesState } from './types'

export function sanitiseSpaces(value: unknown): SpacesState {
	if (!value || typeof value !== 'object') return DEFAULT_SPACES_STATE
	const parsed = value as Partial<SpacesState>
	const spaces = Array.isArray(parsed.spaces)
		? parsed.spaces
				.filter(
					(space): space is Space =>
						Boolean(space) &&
						typeof space === 'object' &&
						typeof (space as Space).id === 'string' &&
						typeof (space as Space).name === 'string' &&
						Array.isArray((space as Space).items)
				)
				.map((space) => ({
					id: space.id,
					name: space.name,
					items: space.items.filter((id) => typeof id === 'string'),
					profileItems: Array.isArray(space.profileItems)
						? space.profileItems.filter(
								(id) => typeof id === 'string'
							)
						: [],
					profileConfigured: space.profileConfigured === true,
				}))
		: []

	if (spaces.length === 0) return DEFAULT_SPACES_STATE

	const activeId = spaces.some((space) => space.id === parsed.activeId)
		? (parsed.activeId as string)
		: spaces[0].id

	return { spaces, activeId }
}

export function usePersistentState<T>(
	key: string,
	fallback: T,
	sanitise: (value: unknown) => T
) {
	const [value, setValue] = useState<T>(fallback)
	const [hydrated, setHydrated] = useState(false)
	const syncEvent = `stalhub-persist:${key}`

	useEffect(() => {
		try {
			const raw = window.localStorage.getItem(key)
			if (raw) setValue(sanitise(JSON.parse(raw)))
		} catch {
			// Ignore unavailable or corrupted storage.
		}
		setHydrated(true)
	}, [key, sanitise])

	useEffect(() => {
		if (!hydrated) return
		try {
			const raw = JSON.stringify(value)
			window.localStorage.setItem(key, raw)
			window.dispatchEvent(new CustomEvent(syncEvent, { detail: raw }))
		} catch {
			// Ignore unavailable storage.
		}
	}, [key, hydrated, value, syncEvent])

	useEffect(() => {
		const sync = (event: Event) => {
			const raw =
				event instanceof CustomEvent
					? event.detail
					: event instanceof StorageEvent && event.key === key
						? event.newValue
						: null
			if (typeof raw !== 'string') return
			try {
				const next = sanitise(JSON.parse(raw))
				setValue((current) =>
					JSON.stringify(current) === JSON.stringify(next)
						? current
						: next
				)
			} catch {
				// Ignore malformed values.
			}
		}
		window.addEventListener(syncEvent, sync)
		window.addEventListener('storage', sync)
		return () => {
			window.removeEventListener(syncEvent, sync)
			window.removeEventListener('storage', sync)
		}
	}, [key, sanitise, syncEvent])

	return [value, setValue, hydrated] as [
		T,
		Dispatch<SetStateAction<T>>,
		boolean,
	]
}

export function useDashboardSpaces() {
	const [spacesState, setSpacesState, hydrated] = usePersistentState(
		SPACES_STORAGE_KEY,
		DEFAULT_SPACES_STATE,
		sanitiseSpaces
	)
	const activeSpace =
		spacesState.spaces.find((space) => space.id === spacesState.activeId) ??
		spacesState.spaces[0]

	return { spacesState, setSpacesState, activeSpace, hydrated }
}
