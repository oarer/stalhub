'use client'

import { useQuery, useSuspenseQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import type { BuildApi } from '@/entities/build-api'
import { buildApiQueries } from '@/entities/build-api'
import { clanQueries } from '@/entities/clan'
import type { Item } from '@/entities/items'
import { itemsQueries } from '@/entities/items'
import type { UserLoadout } from '@/entities/loadout'
import { loadoutQueries } from '@/entities/loadout'
import { useVisibleItems } from '@/lib/unoItems'

export interface GearLookups {
	weapons: Item[]
	armors: Item[]
	buildById: Map<string, BuildApi>
}

const EMPTY_LOOKUPS: GearLookups = {
	weapons: [],
	armors: [],
	buildById: new Map(),
}

/** Item/build dictionaries for resolving loadout ids to names. Safe to call anywhere (non-suspense). */
export function useGearLookups(): GearLookups {
	const { data: weapons } = useQuery(itemsQueries.get({ type: 'weapons' }))
	const { data: armors } = useQuery(itemsQueries.get({ type: 'armor' }))
	const { data: builds } = useQuery(buildApiQueries.list({ take: 500 }))
	const visibleWeapons = useVisibleItems(weapons)
	const visibleArmors = useVisibleItems(armors)

	return useMemo<GearLookups>(
		() => ({
			weapons: visibleWeapons ?? EMPTY_LOOKUPS.weapons,
			armors: visibleArmors ?? EMPTY_LOOKUPS.armors,
			buildById: new Map(
				(builds?.data ?? []).map((b) => [b.id, b] as const)
			),
		}),
		[visibleWeapons, visibleArmors, builds]
	)
}

/** Full gear data for a clan: members + their loadouts + item dictionaries. */
export function useClanGear(clanId: string) {
	const { data: members } = useSuspenseQuery(clanQueries.getMembers(clanId))

	const memberUserIds = useMemo(
		() =>
			(members ?? [])
				.filter((m) => m.user_id != null)
				.map((m) => m.user_id as number),
		[members]
	)
	const { data: loadouts } = useSuspenseQuery(
		loadoutQueries.getMany(memberUserIds)
	)
	const lookups = useGearLookups()

	const loadoutByUserId = useMemo(() => {
		const map = new Map<number, UserLoadout>()
		for (const lo of loadouts ?? []) {
			map.set(lo.user_id, lo)
		}
		return map
	}, [loadouts])

	return {
		members: members ?? [],
		loadoutByUserId,
		...lookups,
	}
}
