'use client'

import { Icon } from '@iconify/react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import Image from 'next/image'
import { useParams, usePathname, useRouter } from 'next/navigation'
import { useLocale, useTranslations } from 'next-intl'
import { useCallback, useMemo, useState } from 'react'
import { Button } from '@/components/app-ui/button'
import { Card } from '@/components/app-ui/card'
import { Combobox } from '@/components/app-ui/combobox'
import Input from '@/components/app-ui/input'
import { PageHeader } from '@/components/app-ui/page-header'
import { Skeleton, toast } from '@/components/ui'
import { GITHUB_RAW_BASE, withDbCacheBust } from '@/constants/github.const'
import {
	type InfoColor,
	type Item,
	infoColorMap,
	type Locale,
} from '@/entities/items'
import { tierListQueries, tierListService } from '@/entities/tier-list'
import { useVisibleItems } from '@/lib/unoItems'
import { cn } from '@/shared/lib/cn'
import {
	ALL_TIER_RANKS,
	TIER_RANK_COLORS,
	TierItemKind,
	type TierListEntry,
	TierRank,
} from '@/types/tier-list.type'
import { ItemPickerModal } from '@/widgets/item-picker'
import {
	type DndItem,
	TierDndProvider,
	useTierDraggable,
	useTierDroppable,
} from './components/editor-dnd'
import { ItemHoverCard } from './components/ItemHoverCard'
import { getItemIconUrl, getItemName } from './components/ItemPicker'
import { useTierTtk } from './hooks/useTierTtk'

function TierRow({
	rank,
	entries,
	items,
	ttkMap,
	onDrop,
	onRemove,
}: {
	rank: TierRank
	entries: TierListEntry[]
	items: Record<string, Item>
	ttkMap: Record<string, { ttk: number; ammoName: string | null }>
	onDrop: (item: DndItem) => void
	onRemove: (itemId: string) => void
}) {
	const t = useTranslations()
	const colors = TIER_RANK_COLORS[rank]

	const { isOver, droppableProps } = useTierDroppable({
		onDrop: (item: DndItem) => {
			onDrop({ ...item, rank })
		},
		accepts: (item: DndItem) => item.rank !== rank,
	})

	return (
		<div className="flex gap-3 border-b border-white/6 py-4 last:border-b-0">
			<div
				className={`flex size-12 shrink-0 items-center justify-center rounded-xl text-lg ring-1 ${colors.bg} ${colors.text} ${colors.ring}`}
			>
				{rank}
			</div>
			<div
				{...droppableProps}
				className={cn(
					'flex min-h-12 flex-1 flex-wrap items-center gap-2 rounded-2xl border p-2 transition-colors',
					isOver
						? 'border-primary bg-primary/5'
						: 'border-white/6 bg-white/2'
				)}
			>
				{entries.length === 0 && (
					<span className="text-muted-foreground font-mono text-[0.625rem]">
						{t('tierlists.empty')}
					</span>
				)}
				{entries.map((entry) => (
					<DraggableEntry
						ammoName={ttkMap[entry.item_id]?.ammoName ?? null}
						entry={entry}
						item={items[entry.item_id]}
						key={entry.item_id}
						onRemove={onRemove}
						ttk={ttkMap[entry.item_id]?.ttk}
					/>
				))}
			</div>
		</div>
	)
}

function DraggableEntry({
	entry,
	item,
	onRemove,
	ttk,
	ammoName,
}: {
	entry: TierListEntry
	item: Item | undefined
	onRemove: (itemId: string) => void
	ttk?: number
	ammoName?: string | null
}) {
	const locale = useLocale()
	const { isDragging, draggableProps } = useTierDraggable({
		item_id: entry.item_id,
		rank: entry.rank,
		position: entry.position,
	})
	const name = item ? getItemName(item, locale) : entry.item_id

	const content = (
		<div
			{...draggableProps}
			className={`group border-border/70 bg-card hover:border-primary/30 smooth flex items-center gap-2 rounded-xl border px-3 py-2 text-sm transition-colors ${
				isDragging ? 'opacity-50' : ''
			}`}
		>
			<Icon
				className="text-foreground/50 size-4 cursor-grab"
				icon="lucide:grip-vertical"
			/>
			{item && (
				<Image
					alt={name}
					className="size-8 shrink-0 object-contain"
					height={24}
					src={getItemIconUrl(item)}
					width={24}
				/>
			)}
			<span
				className={`truncate font-mono`}
				style={{ color: infoColorMap[item?.color as InfoColor] }}
			>
				{name}
			</span>
			<Button
				className="hidden p-2.5 ring-0 group-hover:block"
				onClick={() => onRemove(entry.item_id)}
				type="button"
				variant={'danger'}
			>
				<Icon className="size-3" icon="lucide:x" />
			</Button>
		</div>
	)

	if (!item) return content

	return (
		<ItemHoverCard ammoName={ammoName} item={item} side="right" ttk={ttk}>
			{content}
		</ItemHoverCard>
	)
}

const TIER_LIST_CATEGORIES: Array<{ key: string; labelKey: string }> = [
	{ key: 'general', labelKey: 'tierlists.categories.general' },
	{ key: 'assault_rifle', labelKey: 'tierlists.categories.assault_rifle' },
	{ key: 'sniper_rifle', labelKey: 'tierlists.categories.sniper_rifle' },
	{ key: 'shotgun_rifle', labelKey: 'tierlists.categories.shotgun_rifle' },
	{
		key: 'submachine_gun',
		labelKey: 'tierlists.categories.submachine_gun',
	},
	{ key: 'machine_gun', labelKey: 'tierlists.categories.machine_gun' },
	{ key: 'pistol', labelKey: 'tierlists.categories.pistol' },
]

export default function TierListEditorView() {
	const t = useTranslations()
	const router = useRouter()
	const params = useParams()
	const pathname = usePathname()
	const queryClient = useQueryClient()
	const editId = params.id as string | undefined
	const isEditing = Boolean(editId)
	const inMe = pathname.startsWith('/me')
	const pageTitle = isEditing
		? t('tierlists.editor.edit')
		: t('tierlists.editor.create')
	const crumbs = inMe
		? [
				{ label: t('me.nav.home'), href: '/me' },
				{ label: t('tierlists.title'), href: '/me/tierlists' },
				{ label: pageTitle },
			]
		: [
				{ label: t('tierlists.title'), href: '/tierlists' },
				{ label: pageTitle },
			]

	const { data: existing, isLoading: loadingExisting } = useQuery({
		...tierListQueries.get(editId!),
		enabled: isEditing,
	})

	const [title, setTitle] = useState('')
	const [description, setDescription] = useState('')
	const [itemKind, setItemKind] = useState<TierItemKind>(TierItemKind.WEAPON)
	const [category, setCategory] = useState<string | undefined>(undefined)
	const [entries, setEntries] = useState<TierListEntry[]>([])
	const [initialized, setInitialized] = useState(false)
	const [pickerOpen, setPickerOpen] = useState(false)
	const [previewId, setPreviewId] = useState<string | null>(null)
	const locale = useLocale() as Locale

	if (isEditing && existing && !initialized) {
		setTitle(existing.title)
		setDescription(existing.description ?? '')
		setItemKind(existing.item_kind)
		setCategory(existing.category ?? undefined)
		setEntries(existing.entries ?? [])
		setInitialized(true)
	}

	const categoryOptions = useMemo(
		() =>
			TIER_LIST_CATEGORIES.map((cat) => ({
				value: cat.key,
				label: cat.labelKey,
			})),
		[]
	)

	const { data: rawItems } = useQuery({
		queryKey: ['items', itemKind],
		queryFn: async () => {
			const type = itemKind === TierItemKind.WEAPON ? 'weapons' : 'armor'
			const { data } = await axios.get<Record<string, Item>>(
				withDbCacheBust(`${GITHUB_RAW_BASE}/listing/${type}.json`)
			)
			return data
		},
	})
	const visibleItems = useVisibleItems(
		rawItems ? Object.values(rawItems) : undefined
	)
	const items = useMemo(
		() =>
			visibleItems
				? Object.fromEntries(
						visibleItems.map((item) => [item.id, item])
					)
				: undefined,
		[visibleItems]
	)

	const itemsList = useMemo(() => visibleItems ?? [], [visibleItems])

	const favoriteType = itemKind === TierItemKind.WEAPON ? 'weapon' : 'armor'

	const { getTtk } = useTierTtk()

	const ttkMap = useMemo(() => {
		if (!items || itemKind !== TierItemKind.WEAPON) return {}
		const map: Record<string, { ttk: number; ammoName: string | null }> = {}
		for (const item of Object.values(items)) {
			const res = getTtk(item)
			if (res.ttk > 0 && Number.isFinite(res.ttk)) {
				map[item.id] = res
			}
		}
		return map
	}, [items, itemKind, getTtk])

	const groupedEntries = useMemo(() => {
		const map: Record<TierRank, TierListEntry[]> = {
			S: [],
			A: [],
			B: [],
			C: [],
			D: [],
			E: [],
		}
		for (const entry of entries) {
			map[entry.rank]?.push(entry)
		}
		return map
	}, [entries])

	const handleAddItem = useCallback((itemId: string) => {
		setEntries((prev) => {
			if (prev.some((e) => e.item_id === itemId)) return prev
			return [
				...prev,
				{
					id: Date.now(),
					item_id: itemId,
					rank: TierRank.D,
					ttk: null,
					position: prev.length,
				},
			]
		})
		setPickerOpen(false)
	}, [])

	const handleRemoveItem = useCallback((itemId: string) => {
		setEntries((prev) => prev.filter((e) => e.item_id !== itemId))
	}, [])

	const handleDrop = useCallback((item: DndItem) => {
		setEntries((prev) =>
			prev.map((e) =>
				e.item_id === item.item_id
					? { ...e, rank: item.rank, position: item.position }
					: e
			)
		)
	}, [])

	const saveMutation = useMutation({
		mutationFn: async () => {
			const data = {
				title,
				description: description || undefined,
				item_kind: itemKind,
				category,
				entries: entries.map((e, i) => ({
					item_id: e.item_id,
					rank: e.rank,
					position: i,
					ttk: null,
				})),
			}

			if (isEditing && editId) {
				return tierListService.update(editId, data)
			}
			return tierListService.create(data)
		},
		onSuccess: (result) => {
			toast.success(t('tierlists.saved'))
			queryClient.invalidateQueries({ queryKey: ['tier-lists'] })
			router.push(`/tierlists/${result.external_id}`)
		},
		onError: () => {
			toast.error(t('tierlists.saveError'))
		},
	})

	if (isEditing && loadingExisting) {
		return (
			<div className="flex min-w-0 flex-col gap-7">
				<Skeleton className="h-10 w-64" />
				<Skeleton className="h-40 w-full rounded-3xl" />
				<Skeleton className="h-64 w-full rounded-3xl" />
			</div>
		)
	}

	return (
		<TierDndProvider>
			<div className="flex min-w-0 flex-col gap-7">
				<PageHeader
					actions={
						<Button
							className="gap-2"
							loading={!title.trim() || saveMutation.isPending}
							onClick={() => saveMutation.mutate()}
							size="sm"
						>
							{saveMutation.isPending ? (
								<Icon
									className="size-4 animate-spin"
									icon="lucide:loader-circle"
								/>
							) : (
								<Icon className="size-4" icon="lucide:save" />
							)}
							{t('tierlists.editor.save')}
						</Button>
					}
					crumbs={crumbs}
					title={pageTitle}
				/>

				<Card.Root className="flex flex-col gap-4">
					<Input
						label="tierlists.editor.title"
						onChange={(e) => setTitle(e.target.value)}
						value={title}
					/>
					<Input
						label="tierlists.editor.description"
						onChange={(e) => setDescription(e.target.value)}
						value={description}
					/>
					<div className="flex flex-col gap-1.5">
						<p className="text-muted-foreground font-mono text-[0.625rem]">
							{t('tierlists.editor.category')}
						</p>
						<Combobox
							onValueChange={setCategory}
							options={categoryOptions}
							placeholder="tierlists.editor.categoryPlaceholder"
							value={category}
						/>
					</div>
					<div
						className="border-border/70 flex w-fit flex-wrap gap-1 rounded-xl border bg-white/2 p-1"
						role="group"
					>
						<button
							aria-pressed={itemKind === TierItemKind.WEAPON}
							className={cn(
								'smooth flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-[0.6875rem]',
								itemKind === TierItemKind.WEAPON
									? 'bg-accent text-white shadow-sm'
									: 'text-muted-foreground hover:text-white'
							)}
							onClick={() => setItemKind(TierItemKind.WEAPON)}
							type="button"
						>
							{t('tierlists.weapons')}
						</button>
						<button
							aria-pressed={itemKind === TierItemKind.ARMOR}
							className={cn(
								'smooth flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-[0.6875rem]',
								itemKind === TierItemKind.ARMOR
									? 'bg-accent text-white shadow-sm'
									: 'text-muted-foreground hover:text-white'
							)}
							onClick={() => setItemKind(TierItemKind.ARMOR)}
							type="button"
						>
							{t('tierlists.armor')}
						</button>
					</div>
				</Card.Root>

				<Card.Root className="flex flex-col gap-0 px-5 py-2">
					{ALL_TIER_RANKS.map((rank) => (
						<TierRow
							entries={groupedEntries[rank] ?? []}
							items={items ?? {}}
							key={rank}
							onDrop={handleDrop}
							onRemove={handleRemoveItem}
							rank={rank}
							ttkMap={ttkMap}
						/>
					))}
				</Card.Root>

				<Button
					className="w-fit gap-2"
					onClick={() => {
						setPreviewId(null)
						setPickerOpen(true)
					}}
					size="sm"
					variant="primary"
				>
					<Icon className="size-4" icon="lucide:plus" />
					{t('tierlists.editor.addItem')}
				</Button>

				<ItemPickerModal
					emptyTitle="tierlists.empty"
					favoriteType={favoriteType}
					items={itemsList}
					locale={locale}
					onConfirm={handleAddItem}
					previewId={previewId}
					searchLabel="tierlists.editor.searchItems"
					setPreviewId={setPreviewId}
					setShowModal={setPickerOpen}
					showModal={pickerOpen}
					title={t('tierlists.editor.pickItem')}
				/>
			</div>
		</TierDndProvider>
	)
}
