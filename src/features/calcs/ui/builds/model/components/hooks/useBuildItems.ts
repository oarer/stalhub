'use client'

import { useQuery, useSuspenseQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { itemsQueries } from '@/entities/items'
import { useVisibleItems } from '@/lib/unoItems'
import type { Build } from '@/types/build.type'

export function useBuildItems(build?: Build) {
	const armorsQuery = useSuspenseQuery(itemsQueries.get({ type: 'armor' }))
	const containersQuery = useSuspenseQuery(
		itemsQueries.get({ type: 'containers' })
	)
	const artefactsQuery = useSuspenseQuery(
		itemsQueries.get({ type: 'artefact' })
	)
	const consumablesQuery = useSuspenseQuery(
		itemsQueries.get({ type: 'consumables' })
	)
	const weaponsQuery = useQuery({
		...itemsQueries.get({ type: 'weapons' }),
		enabled: Boolean(build?.knife),
	})
	const grenadesQuery = useQuery({
		...itemsQueries.get({ type: 'grenades' }),
		enabled: Boolean(build?.grenade),
	})

	const armors = useVisibleItems(armorsQuery.data) ?? []
	const containers = useVisibleItems(containersQuery.data) ?? []
	const artefacts = useVisibleItems(artefactsQuery.data) ?? []
	const consumables = useVisibleItems(consumablesQuery.data) ?? []
	const visibleWeapons = useVisibleItems(weaponsQuery.data) ?? []

	const knifeItems = useMemo(
		() => visibleWeapons.filter((item) => item.category === 'weapon/melee'),
		[visibleWeapons]
	)
	const grenadeItems = useMemo(
		() =>
			(grenadesQuery.data ?? []).filter(
				(item) => item.category === 'grenade'
			),
		[grenadesQuery.data]
	)

	const allItems = useMemo(
		() => [
			...armors,
			...containers,
			...artefacts,
			...consumables,
			...knifeItems,
			...grenadeItems,
		],
		[armors, containers, artefacts, consumables, knifeItems, grenadeItems]
	)

	return {
		armors,
		containers,
		artefacts,
		consumables,
		knifeItems,
		grenadeItems,
		allItems,
	}
}
