'use client'

import { useMemo, useState } from 'react'
import type { ModuleRarity } from '@/types/module.type'
import {
	type AuctionSortDirection,
	type AuctionSortKey,
	filterLots,
	type LotRangeFilter,
	type SortableLot,
	sortLots,
} from '@/views/auction/components/auctionSort'

export function useAuctionControls<T extends SortableLot>(lots: T[]) {
	const [sort, setSort] = useState<AuctionSortKey>('default')
	const [sortDirection, setSortDirection] =
		useState<AuctionSortDirection>('desc')
	const [selectedModules, setSelectedModules] = useState<string[]>([])
	const [selectedRarities, setSelectedRarities] = useState<ModuleRarity[]>([])
	const [price, setPrice] = useState<LotRangeFilter>({})
	const [percent, setPercent] = useState<LotRangeFilter>({})

	const handleSortChange = (next: AuctionSortKey) => {
		setSort(next)
		setSortDirection('desc')
	}

	const toggleSortDirection = () => {
		setSortDirection((current) => (current === 'desc' ? 'asc' : 'desc'))
	}

	const selectedSet = useMemo(
		() => new Set(selectedModules),
		[selectedModules]
	)

	const raritySet = useMemo(
		() => new Set(selectedRarities),
		[selectedRarities]
	)

	const filteredSorted = useMemo(() => {
		const filtered = filterLots(lots, {
			price,
			percent,
			selectedModules: selectedSet,
			selectedRarities: raritySet,
		})
		return sortLots(filtered, sort, selectedSet, sortDirection)
	}, [lots, price, percent, selectedSet, raritySet, sort, sortDirection])

	return {
		sort,
		setSort: handleSortChange,
		sortDirection,
		toggleSortDirection,
		selectedModules,
		setSelectedModules,
		selectedRarities,
		setSelectedRarities,
		price,
		setPrice,
		percent,
		setPercent,
		filteredSorted,
	}
}
