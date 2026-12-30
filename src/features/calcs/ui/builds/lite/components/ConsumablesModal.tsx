'use client'

import { Icon } from '@iconify/react'
import { useQuery, useSuspenseQuery } from '@tanstack/react-query'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useMemo, useState } from 'react'
import { Button } from '@/components/app-ui/button'
import Input from '@/components/app-ui/input'
import { HoverCard } from '@/components/ui'
import {
	type BoostSet,
	useBoostSetsStore,
	useBuildStore,
} from '@/entities/build'
import {
	InfoColor,
	type Item,
	infoColorMap,
	itemsQueries,
} from '@/entities/items'
import { getLocale } from '@/lib/getLocale'
import { getItemIcon } from '@/lib/itemIcon'
import { useVisibleItems } from '@/lib/unoItems'
import { cn } from '@/shared/lib/cn'
import { BoostButtons, type BoostCategory } from '@/types/build.type'
import { collectListBlocks, messageToString } from '@/utils/itemUtils'
import { ListBlock } from '@/widgets/item-blocks'
import type { StatFilterGroup } from '@/widgets/item-picker'
import { ItemPickerModal } from '@/widgets/item-picker'
import {
	buildPositiveNegativeOptions,
	filterItemsByEffects,
} from '../../utils/effectFilters'

const CATEGORIES = Object.keys(BoostButtons) as BoostCategory[]
const EXTRA_CATEGORIES = ['knife', 'grenade'] as const
type ExtraCategory = (typeof EXTRA_CATEGORIES)[number]
type SlotCategory = BoostCategory | ExtraCategory
const ALL_CATEGORIES: SlotCategory[] = [...CATEGORIES, ...EXTRA_CATEGORIES]

const SLOT_ICONS: Record<SlotCategory, string> = {
	...BoostButtons,
	knife: 'lucide:sword',
	grenade: 'lucide:bomb',
}

const MAX_WEAPON_KNIFE_CATEGORY = 'weapon/melee'

const boostSearchCache = new WeakMap<Item, string>()

function getBoostSearchString(item: Item): string {
	const cached = boostSearchCache.get(item)
	if (cached !== undefined) return cached

	const search = JSON.stringify(item.infoBlocks).toLowerCase()
	boostSearchCache.set(item, search)
	return search
}

function groupBoostsByCategory(items: Item[]): Map<BoostCategory, Item[]> {
	const grouped = new Map<BoostCategory, Item[]>(
		CATEGORIES.map((category) => [category, []])
	)
	const lowered = CATEGORIES.map(
		(category) => [category, category.toLowerCase()] as const
	)

	for (const item of items) {
		if (!item.infoBlocks) continue
		const search = getBoostSearchString(item)
		for (const [category, catLower] of lowered) {
			if (search.includes(catLower)) {
				grouped.get(category)?.push(item)
			}
		}
	}

	return grouped
}

function isBoostCategory(category: SlotCategory): category is BoostCategory {
	return category in BoostButtons
}

function categoryLabelKey(category: SlotCategory) {
	if (category === 'knife') return 'modals.builds.consumables.knife'
	if (category === 'grenade') return 'modals.builds.consumables.grenades'
	return `boost.${category.split('.').pop()}`
}

function categoryPickTitle(
	category: SlotCategory,
	t: ReturnType<typeof useTranslations>
) {
	if (category === 'knife') {
		return t('modals.builds.consumables.pick_knife')
	}
	if (category === 'grenade') {
		return t('modals.builds.consumables.pick_grenades')
	}
	return `${t('modals.builds.consumables.pick_boost')} ${t(categoryLabelKey(category))}`
}

function ConsumableSlot({
	category,
	items,
	selectedItemId,
	onOpen,
	onRemove,
}: {
	category: SlotCategory
	items: Item[]
	selectedItemId: string | null
	onOpen: () => void
	onRemove: () => void
}) {
	const locale = getLocale()
	const t = useTranslations()
	const pickTitle = categoryPickTitle(category, t)

	const selectedItemData = items.find((i) => i.id === selectedItemId) ?? null

	return (
		<div className="relative size-14">
			<Button
				aria-label={pickTitle}
				className="size-12 px-2 py-2"
				onClick={onOpen}
				size={'icon'}
				title={pickTitle}
				variant={'secondary'}
			>
				{selectedItemId && selectedItemData ? (
					<HoverCard.Root>
						<HoverCard.Trigger className="flex items-center">
							<Image
								alt={messageToString(
									selectedItemData.name,
									locale
								)}
								className="size-14 object-contain"
								height={52}
								src={`https://cdn.stalhub.dev/db${getItemIcon(selectedItemData)}`}
								width={52}
							/>
						</HoverCard.Trigger>

						<HoverCard.Content className="min-w-80" side="top">
							<div className="relative gap-2">
								<p
									className="mb-4"
									style={{
										color:
											infoColorMap[
												selectedItemData.color as InfoColor
											] || InfoColor.DEFAULT,
									}}
								>
									{messageToString(
										selectedItemData.name,
										locale
									)}
								</p>

								{collectListBlocks(selectedItemData.infoBlocks)
									.filter(
										(b) =>
											Array.isArray(b.elements) &&
											b.elements.length > 0
									)
									.filter(
										(_, idx) =>
											idx !== 0 && idx !== 5 && idx !== 1
									)
									.map((block, idx) => (
										<ListBlock
											block={block}
											className="text-[13px]"
											key={idx}
											locale={locale}
											numericVariants={0}
											withCard={false}
										/>
									))}
							</div>
						</HoverCard.Content>
					</HoverCard.Root>
				) : (
					<Icon className="size-6" icon={SLOT_ICONS[category]} />
				)}
			</Button>

			{selectedItemId && selectedItemData && (
				<Button
					aria-label={t('build.labels.delete')}
					className="absolute -top-1 -right-1 z-10 flex size-6! items-center justify-center"
					onClick={onRemove}
					size={'icon-sm'}
					title={t('build.labels.delete')}
					variant="danger"
				>
					<Icon className="text-sm" icon="lucide:trash" />
				</Button>
			)}
		</div>
	)
}

function BoostCategoryTabs({
	activeCategory,
	onSelect,
}: {
	activeCategory: SlotCategory
	onSelect: (category: SlotCategory) => void
}) {
	const t = useTranslations()

	return (
		<div className="flex flex-col gap-1">
			<p className="text-muted-foreground text-sm">
				{t('modals.builds.consumables.boost_list')}
			</p>
			<div className="grid grid-cols-8 gap-1">
				{ALL_CATEGORIES.map((category) => (
					<Button
						aria-label={t(categoryLabelKey(category))}
						key={category}
						onClick={() => onSelect(category)}
						size={'icon'}
						title={t(categoryLabelKey(category))}
						variant={
							activeCategory === category ? 'bordered' : 'ghost'
						}
					>
						<Icon className="text-lg" icon={SLOT_ICONS[category]} />
					</Button>
				))}
			</div>
		</div>
	)
}

function BoostSetsPanel({
	items,
	boosts,
	onApply,
}: {
	items: Item[]
	boosts: Record<BoostCategory, string | null>
	onApply: (boostSet: BoostSet) => void
}) {
	const t = useTranslations()
	const locale = getLocale()

	const sets = useBoostSetsStore((s) => s.sets)
	const addSet = useBoostSetsStore((s) => s.addSet)
	const removeSet = useBoostSetsStore((s) => s.removeSet)

	const [isCreating, setIsCreating] = useState(false)
	const [name, setName] = useState('')

	const itemsById = useMemo(
		() => new Map(items.map((item) => [item.id, item])),
		[items]
	)

	const selectedCount = Object.values(boosts).filter(Boolean).length

	const handleSave = () => {
		if (selectedCount === 0) return

		const finalName =
			name.trim() ||
			t('modals.builds.consumables.sets.default_name', {
				index: sets.length + 1,
			})

		addSet(finalName, boosts)
		setName('')
		setIsCreating(false)
	}

	const handleCancel = () => {
		setName('')
		setIsCreating(false)
	}

	return (
		<div className="flex h-full max-h-[45dvh] min-h-0 flex-col gap-3">
			<div className="flex items-center justify-between gap-2">
				<h3 className="text-sm">
					{t('modals.builds.consumables.sets.title')}
				</h3>
				<span className="text-muted-foreground text-xs">
					{sets.length}
				</span>
			</div>

			<div className="min-h-0 flex-1 overflow-y-auto">
				{sets.length === 0 ? (
					<p className="text-muted-foreground px-2 py-6 text-center text-sm">
						{t('modals.builds.consumables.sets.empty')}
					</p>
				) : (
					<div className="flex flex-col gap-2">
						{sets.map((boostSet) => {
							const setItems = CATEGORIES.map((category) => {
								const boostId = boostSet.boosts[category]
								if (!boostId) return null

								const item = itemsById.get(boostId)
								if (!item) return null

								return { category, item }
							}).filter(
								(
									entry
								): entry is {
									category: BoostCategory
									item: Item
								} => entry !== null
							)

							return (
								<div
									className="border-primary/20 bg-card flex flex-col gap-2 rounded-lg border-2 p-2"
									key={boostSet.id}
								>
									<p
										className="truncate text-sm"
										title={boostSet.name}
									>
										{boostSet.name}
									</p>

									{setItems.length > 0 && (
										<div className="flex flex-wrap gap-1">
											{setItems.map(
												({ category, item }) => (
													<Image
														alt={messageToString(
															item.name,
															locale
														)}
														className="size-7 object-contain"
														height={28}
														key={category}
														src={`https://cdn.stalhub.dev/db${getItemIcon(item)}`}
														title={messageToString(
															item.name,
															locale
														)}
														width={28}
													/>
												)
											)}
										</div>
									)}

									<div className="flex items-center gap-1">
										<Button
											className="flex-1 justify-center py-1 text-sm"
											onClick={() => onApply(boostSet)}
											variant="bordered"
										>
											{t(
												'modals.builds.consumables.sets.apply'
											)}
										</Button>
										<Button
											aria-label={t(
												'modals.builds.consumables.sets.delete'
											)}
											className="size-8 p-0"
											onClick={() =>
												removeSet(boostSet.id)
											}
											title={t(
												'modals.builds.consumables.sets.delete'
											)}
											variant="ghost"
										>
											<Icon
												className="text-base"
												icon="lucide:trash"
											/>
										</Button>
									</div>
								</div>
							)
						})}
					</div>
				)}
			</div>

			<div className="border-primary/20 border-t pt-3">
				{isCreating ? (
					<div className="flex flex-col gap-2">
						<Input
							autoFocus
							onChange={(e) => setName(e.target.value)}
							onKeyDown={(e) => {
								if (e.key === 'Enter') {
									e.preventDefault()
									handleSave()
								}
							}}
							placeholder={t(
								'modals.builds.consumables.sets.name_placeholder'
							)}
							value={name}
						/>
						<div className="flex gap-1">
							<Button
								className="flex-1 justify-center py-1 text-sm"
								disabled={selectedCount === 0}
								onClick={handleSave}
								variant="bordered"
							>
								{t('modals.builds.consumables.sets.save')}
							</Button>
							<Button
								className="justify-center py-1 text-sm"
								onClick={handleCancel}
								variant="ghost"
							>
								{t('modals.builds.consumables.sets.cancel')}
							</Button>
						</div>
					</div>
				) : (
					<Button
						className={cn(
							'w-full justify-center gap-2',
							selectedCount === 0 && 'opacity-50'
						)}
						disabled={selectedCount === 0}
						onClick={() => setIsCreating(true)}
						variant="bordered"
					>
						<Icon className="text-lg" icon="lucide:plus" />
						{t('modals.builds.consumables.sets.save_current')}
					</Button>
				)}
				{selectedCount === 0 && (
					<p className="text-muted-foreground mt-2 text-center text-xs">
						{t('modals.builds.consumables.sets.nothing_to_save')}
					</p>
				)}
			</div>
		</div>
	)
}

export default function ConsumablesModalLite() {
	const { data: queryItems } = useSuspenseQuery(
		itemsQueries.get({ type: 'consumables' })
	)
	const items = useVisibleItems(queryItems) ?? []
	const locale = getLocale()
	const t = useTranslations()

	const boost = useBuildStore((s) => s.build.boost)
	const knife = useBuildStore((s) => s.build.knife ?? null)
	const grenade = useBuildStore((s) => s.build.grenade ?? null)
	const setBoost = useBuildStore((s) => s.setBoost)
	const setBoosts = useBuildStore((s) => s.setBoosts)
	const removeBoost = useBuildStore((s) => s.removeBoost)
	const setKnife = useBuildStore((s) => s.setKnife)
	const removeKnife = useBuildStore((s) => s.removeKnife)
	const setGrenade = useBuildStore((s) => s.setGrenade)
	const removeGrenade = useBuildStore((s) => s.removeGrenade)

	const [showModal, setShowModal] = useState(false)
	const [activeCategory, setActiveCategory] = useState<SlotCategory>(
		CATEGORIES[0]
	)
	const [previewId, setPreviewId] = useState<string | null>(null)
	const [selectedPositiveStats, setSelectedPositiveStats] = useState<
		string[]
	>([])
	const [selectedNegativeStats, setSelectedNegativeStats] = useState<
		string[]
	>([])

	const { data: weaponsData } = useQuery({
		...itemsQueries.get({ type: 'weapons' }),
		enabled: Boolean(knife) || (showModal && activeCategory === 'knife'),
	})
	const visibleWeapons = useVisibleItems(weaponsData)
	const knifeItems = useMemo(
		() =>
			(visibleWeapons ?? []).filter(
				(item) => item.category === MAX_WEAPON_KNIFE_CATEGORY
			),
		[visibleWeapons]
	)

	const { data: grenadesData } = useQuery({
		...itemsQueries.get({ type: 'grenades' }),
		enabled:
			Boolean(grenade) || (showModal && activeCategory === 'grenade'),
	})
	const grenadeItems = useMemo(
		() =>
			(grenadesData ?? []).filter((item) => item.category === 'grenade'),
		[grenadesData]
	)

	const itemsByCategory = useMemo(() => groupBoostsByCategory(items), [items])

	const categoryItems = useMemo(() => {
		if (activeCategory === 'knife') return knifeItems
		if (activeCategory === 'grenade') return grenadeItems
		return itemsByCategory.get(activeCategory) ?? []
	}, [activeCategory, grenadeItems, itemsByCategory, knifeItems])

	const effectOptions = useMemo(
		() =>
			isBoostCategory(activeCategory)
				? buildPositiveNegativeOptions(categoryItems, locale)
				: { positiveOptions: [], negativeOptions: [] },
		[activeCategory, categoryItems, locale]
	)

	const statFilteredItems = useMemo(
		() =>
			filterItemsByEffects(
				categoryItems,
				locale,
				selectedPositiveStats,
				selectedNegativeStats
			),
		[categoryItems, locale, selectedPositiveStats, selectedNegativeStats]
	)

	const statFilters = useMemo<StatFilterGroup[]>(
		() => [
			...(effectOptions.positiveOptions.length > 0
				? [
						{
							label: 'build.labels.positive_stats',
							options: effectOptions.positiveOptions,
							values: selectedPositiveStats,
							onValuesChange: setSelectedPositiveStats,
						},
					]
				: []),
			...(effectOptions.negativeOptions.length > 0
				? [
						{
							label: 'build.labels.negative_stats',
							options: effectOptions.negativeOptions,
							values: selectedNegativeStats,
							onValuesChange: setSelectedNegativeStats,
						},
					]
				: []),
		],
		[effectOptions, selectedPositiveStats, selectedNegativeStats]
	)

	const getSelectedId = (category: SlotCategory): string | null => {
		if (category === 'knife') return knife
		if (category === 'grenade') return grenade
		return boost[category] ?? null
	}

	const getSlotItems = (category: SlotCategory): Item[] => {
		if (category === 'knife') return knifeItems
		if (category === 'grenade') return grenadeItems
		return items
	}

	const openPicker = (category: SlotCategory) => {
		setActiveCategory(category)
		setPreviewId(getSelectedId(category))
		setSelectedPositiveStats([])
		setSelectedNegativeStats([])
		setShowModal(true)
	}

	const handleCategorySelect = (category: SlotCategory) => {
		setActiveCategory(category)
		setPreviewId(getSelectedId(category))
		setSelectedPositiveStats([])
		setSelectedNegativeStats([])
	}

	const handleRemove = (category: SlotCategory) => {
		if (category === 'knife') {
			removeKnife()
			return
		}
		if (category === 'grenade') {
			removeGrenade()
			return
		}
		removeBoost(category)
	}

	const handleConfirm = (itemId: string) => {
		if (activeCategory === 'knife') {
			setKnife(itemId)
		} else if (activeCategory === 'grenade') {
			setGrenade(itemId)
		} else {
			setBoost(activeCategory, itemId)
		}
		setShowModal(false)
	}

	const handleModalOpenChange = (open: boolean) => {
		setShowModal(open)
		if (!open) setPreviewId(null)
	}

	const handleApplySet = (boostSet: BoostSet) => {
		setBoosts(boostSet.boosts)
		setShowModal(false)
	}

	const emptyTitle =
		activeCategory === 'knife'
			? 'modals.builds.consumables.pick_knife'
			: activeCategory === 'grenade'
				? 'modals.builds.consumables.pick_grenades'
				: 'modals.builds.consumables.header'

	const favoriteType =
		activeCategory === 'knife'
			? 'weapon'
			: activeCategory === 'grenade'
				? 'grenade'
				: 'boost'

	return (
		<>
			<div className="grid w-full grid-cols-4 justify-items-center gap-4">
				{ALL_CATEGORIES.map((category) => (
					<ConsumableSlot
						category={category}
						items={getSlotItems(category)}
						key={category}
						onOpen={() => openPicker(category)}
						onRemove={() => handleRemove(category)}
						selectedItemId={getSelectedId(category)}
					/>
				))}
			</div>

			<ItemPickerModal
				aside={
					<BoostSetsPanel
						boosts={boost}
						items={items}
						onApply={handleApplySet}
					/>
				}
				contentClassName="max-w-6xl"
				emptyTitle={emptyTitle}
				favoriteType={favoriteType}
				infoHeader={
					<p className="text-muted-foreground text-sm">
						{t('modals.builds.consumables.boost_info')}
					</p>
				}
				items={statFilteredItems}
				listHeader={
					<BoostCategoryTabs
						activeCategory={activeCategory}
						onSelect={handleCategorySelect}
					/>
				}
				locale={locale}
				onConfirm={handleConfirm}
				previewId={previewId}
				setPreviewId={setPreviewId}
				setShowModal={handleModalOpenChange}
				showModal={showModal}
				statFilters={statFilters}
				title={categoryPickTitle(activeCategory, t)}
			/>
		</>
	)
}
