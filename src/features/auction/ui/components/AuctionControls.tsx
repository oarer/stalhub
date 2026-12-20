'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { useMemo } from 'react'
import { Button } from '@/components/app-ui/button'
import { Combobox, type ComboboxOption } from '@/components/app-ui/combobox'
import Input from '@/components/app-ui/input'
import {
	getModuleGroupByAttributeType,
	useModulesData,
} from '@/features/modules'
import type { ModuleGroupKey, ModuleRarity } from '@/types/module.type'
import type { ArtifactAdditional } from '@/utils/artUtils'
import {
	type AuctionSortDirection,
	type AuctionSortKey,
	type LotRangeFilter,
	RARITY_ORDER,
} from '../../lib/auction-sort'

const SORT_OPTIONS: ComboboxOption[] = [
	{ value: 'default', label: 'items.auction.sort_default' },
	{ value: 'newest', label: 'items.auction.sort_newest' },
	{ value: 'price', label: 'items.auction.sort_price' },
	{ value: 'rarity', label: 'items.auction.sort_rarity' },
]

const RARITY_OPTIONS: ComboboxOption[] = RARITY_ORDER.map((rarity) => ({
	value: rarity,
	label: `arts.ART_QUALITY_${rarity.toUpperCase()}`,
}))

const GROUP_ORDER: ModuleGroupKey[] = ['add-on', 'deviation', 'concept']

const GROUP_LABEL_KEYS: Record<ModuleGroupKey, string> = {
	'add-on': 'modules.groupAddOn',
	deviation: 'modules.groupDeviation',
	concept: 'modules.groupConcept',
}

type Props = {
	lots: { additional?: ArtifactAdditional }[]
	sort: AuctionSortKey
	onSortChange: (sort: AuctionSortKey) => void
	sortDirection: AuctionSortDirection
	onSortDirectionToggle: () => void
	selectedModules: string[]
	onSelectedModulesChange: (values: string[]) => void
	selectedRarities: ModuleRarity[]
	onSelectedRaritiesChange: (values: ModuleRarity[]) => void
	price: LotRangeFilter
	onPriceChange: (range: LotRangeFilter) => void
}

export function AuctionControls({
	lots,
	sort,
	onSortChange,
	sortDirection,
	onSortDirectionToggle,
	selectedModules,
	onSelectedModulesChange,
	selectedRarities,
	onSelectedRaritiesChange,
	price,
	onPriceChange,
}: Props) {
	const t = useTranslations()
	const modules = useModulesData()
	const sortDirectionTitle = `${t('items.auction.sort_direction')}: ${t(
		sortDirection === 'desc'
			? 'items.auction.sort_desc'
			: 'items.auction.sort_asc'
	)}`

	const categoryOptions = useMemo(() => {
		const byGroup = new Map<ModuleGroupKey, ComboboxOption[]>()
		const groupByKey = new Map<string, ModuleGroupKey>()
		const nameByKey = new Map<string, string>()

		for (const group of modules.groups) {
			for (const module of group.modules) {
				groupByKey.set(module.key, group.key)
				nameByKey.set(module.key, module.lines.ru)
			}
		}

		for (const lot of lots) {
			for (const attr of lot.additional?.attributes ?? []) {
				const group =
					groupByKey.get(attr.definitionId) ??
					getModuleGroupByAttributeType(attr.type)

				const list = byGroup.get(group) ?? []
				if (list.some((o) => o.value === attr.definitionId)) {
					continue
				}

				list.push({
					value: attr.definitionId,
					label:
						nameByKey.get(attr.definitionId) ?? attr.definitionId,
				})
				byGroup.set(group, list)
			}
		}

		return byGroup
	}, [lots, modules])

	return (
		<div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
			<div className="flex gap-2 sm:col-span-2 xl:col-span-1">
				<Combobox
					className="min-w-0 flex-1"
					onValueChange={(v) =>
						onSortChange((v || 'default') as AuctionSortKey)
					}
					options={SORT_OPTIONS}
					placeholder="items.auction.sort"
					value={sort}
				/>

				<Button
					aria-label={sortDirectionTitle}
					className="size-10 shrink-0 px-0"
					onClick={onSortDirectionToggle}
					size="md"
					title={sortDirectionTitle}
					variant="outline"
				>
					<Icon
						className="text-lg"
						icon={
							sortDirection === 'desc'
								? 'lucide:arrow-down'
								: 'lucide:arrow-up'
						}
					/>
				</Button>
			</div>

			<Combobox
				className="w-full"
				multiple
				onValuesChange={(values) =>
					onSelectedRaritiesChange(values as ModuleRarity[])
				}
				options={RARITY_OPTIONS}
				placeholder="items.auction.sort_rarity"
				values={selectedRarities}
			/>

			<div className="bg-background/40 ring-primary/15 flex min-w-0 items-center gap-1.5 rounded-lg px-2 py-1 ring-1 sm:col-span-2 xl:col-span-2">
				<Icon
					className="text-muted-foreground size-4 shrink-0"
					icon="lucide:coins"
				/>
				<span className="text-muted-foreground hidden shrink-0 text-[11px] font-semibold sm:inline">
					{t('items.auction.sort_price')}
				</span>
				<Input
					aria-label={`${t('items.auction.sort_price')}: ${t('items.auction.range_from')}`}
					className="h-8 border-0 bg-transparent px-1.5 text-center shadow-none focus:border-0"
					containerClass="min-w-0 flex-1"
					inputMode="numeric"
					min={0}
					onChange={(e) =>
						onPriceChange({
							...price,
							min:
								e.target.value === ''
									? undefined
									: Number(e.target.value),
						})
					}
					placeholder={t('items.auction.range_from')}
					showStepper={false}
					type="number"
					value={price.min ?? ''}
				/>

				<span className="text-muted-foreground shrink-0">—</span>

				<Input
					aria-label={`${t('items.auction.sort_price')}: ${t('items.auction.range_to')}`}
					className="h-8 border-0 bg-transparent px-1.5 text-center shadow-none focus:border-0"
					containerClass="min-w-0 flex-1"
					inputMode="numeric"
					min={0}
					onChange={(e) =>
						onPriceChange({
							...price,
							max:
								e.target.value === ''
									? undefined
									: Number(e.target.value),
						})
					}
					placeholder={t('items.auction.range_to')}
					showStepper={false}
					type="number"
					value={price.max ?? ''}
				/>
			</div>

			{GROUP_ORDER.map((group) => {
				const options = categoryOptions.get(group)
				if (!options?.length) return null

				return (
					<Combobox
						className="w-full"
						key={group}
						multiple
						onValuesChange={onSelectedModulesChange}
						options={options}
						placeholder={GROUP_LABEL_KEYS[group]}
						values={selectedModules}
					/>
				)
			})}
		</div>
	)
}
