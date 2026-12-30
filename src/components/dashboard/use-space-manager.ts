'use client'

import {
	type Dispatch,
	type SetStateAction,
	useCallback,
	useState,
} from 'react'
import type { Space, SpaceItemScope, SpacesState } from './types'

export function useSpaceManager({
	spacesState,
	setSpacesState,
	activeSpace,
}: {
	spacesState: SpacesState
	setSpacesState: Dispatch<SetStateAction<SpacesState>>
	activeSpace: Space
}) {
	const [spaceModalOpen, setSpaceModalOpen] = useState(false)
	const [spaceModalSection, setSpaceModalSection] =
		useState<SpaceItemScope>('main')
	const [editingSpaceId, setEditingSpaceId] = useState<string | null>(null)

	const editingSpace = editingSpaceId
		? (spacesState.spaces.find((space) => space.id === editingSpaceId) ??
			null)
		: null

	const setActiveSpace = useCallback(
		(id: string) => {
			setSpacesState((current) => ({ ...current, activeId: id }))
		},
		[setSpacesState]
	)

	const openCreateSpace = useCallback(() => {
		setEditingSpaceId(null)
		setSpaceModalSection('main')
		setSpaceModalOpen(true)
	}, [])

	const openEditSpace = useCallback(
		(id = activeSpace.id) => {
			setEditingSpaceId(id)
			setSpaceModalSection('main')
			setSpaceModalOpen(true)
		},
		[activeSpace.id]
	)

	const openProfileSpace = useCallback(
		(id = activeSpace.id) => {
			setEditingSpaceId(id)
			setSpaceModalSection('profile')
			setSpaceModalOpen(true)
		},
		[activeSpace.id]
	)

	const handleSpaceModalOpenChange = useCallback((open: boolean) => {
		setSpaceModalOpen(open)
		if (!open) setEditingSpaceId(null)
	}, [])

	const deleteSpace = useCallback(
		(id: string) => {
			setSpacesState((current) => {
				if (current.spaces.length <= 1) return current
				const spaces = current.spaces.filter((space) => space.id !== id)
				return {
					spaces,
					activeId:
						current.activeId === id
							? spaces[0].id
							: current.activeId,
				}
			})
		},
		[setSpacesState]
	)

	const saveSpace = useCallback(
		(name: string, items: string[], profileItems: string[]) => {
			if (editingSpaceId) {
				setSpacesState((current) => ({
					...current,
					spaces: current.spaces.map((space) =>
						space.id === editingSpaceId
							? {
									...space,
									name,
									items,
									profileItems,
									profileConfigured: true,
								}
							: space
					),
				}))
			} else {
				const id = `space-${Date.now().toString(36)}`
				setSpacesState((current) => ({
					spaces: [
						...current.spaces,
						{
							id,
							name,
							items,
							profileItems,
							profileConfigured: true,
						},
					],
					activeId: id,
				}))
			}
			setSpaceModalOpen(false)
			setEditingSpaceId(null)
		},
		[editingSpaceId, setSpacesState]
	)

	return {
		spaceModalOpen,
		spaceModalSection,
		editingSpace,
		setActiveSpace,
		openCreateSpace,
		openEditSpace,
		openProfileSpace,
		handleSpaceModalOpenChange,
		deleteSpace,
		saveSpace,
	}
}
