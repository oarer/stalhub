'use client'

import { Icon } from '@iconify/react'
import { useVirtualizer } from '@tanstack/react-virtual'
import Image from 'next/image'
import { useTheme } from 'next-themes'
import { useMemo, useRef } from 'react'
import type { Item, Locale } from '@/entities/items'
import { colorPriority, InfoColor, infoColorMap } from '@/entities/items'
import { useFuseSearch } from '@/hooks/useFuseSearch'
import { cn } from '@/lib/cn'
import { getItemIcon } from '@/lib/itemIcon'
import {
	type FavoriteType,
	useFavoritesStore,
} from '@/stores/useFavorites.store'
import { messageToString } from '@/utils/itemUtils'

type ItemsListProps = {
	items: Item[]
	locale: Locale
	query?: string
	onSelectItem?: (itemId: string) => void
	selectedItemId?: string | null
	className?: string
	favoriteType?: FavoriteType
	showFavorites?: boolean
	preserveOrder?: boolean
	minLength?: number
	emptyText?: string
}

type RowProps = {
	items: Item[]
	locale: Locale
	onSelectItem?: (itemId: string) => void
	selectedItemId?: string | null
	favoriteType?: FavoriteType
	isFavorite: (type: FavoriteType, id: string) => boolean
	toggleFavorite: (type: FavoriteType, id: string) => void
	isDark: boolean
}

const ITEM_HEIGHT = 56

const Row = ({
	item,
	locale,
	onSelectItem,
	selectedItemId,
	favoriteType,
	isFavorite,
	toggleFavorite,
	isDark,
}: {
	item: Item
} & Omit<RowProps, 'items'>) => {
	const isActive = selectedItemId === item.id
	const itemColor = infoColorMap[item.color as InfoColor] || InfoColor.DEFAULT
	const isFav = favoriteType ? isFavorite(favoriteType, item.id) : false

	return (
		<div className="h-14">
			<div
				className="relative m-1 flex cursor-pointer items-center justify-between gap-2 rounded-xl border-2 p-2 transition-colors"
				onClick={() => onSelectItem?.(item.id)}
				style={
					{
						background: isActive
							? !isDark
								? `color-mix(in srgb, ${itemColor} 40%, var(--foreground))`
								: `${itemColor}40`
							: undefined,

						borderColor: !isDark
							? `color-mix(in srgb, ${itemColor} 50%, var(--foreground))`
							: `${itemColor}80`,
					} as React.CSSProperties
				}
			>
				<div className="flex items-center gap-2">
					<Image
						alt={messageToString(item.name, locale)}
						className="h-8 w-8 object-contain"
						height={32}
						src={`https://cdn.stalhub.dev/db${getItemIcon(item)}`}
						width={32}
					/>

					<p
						className="max-w-50 truncate text-sm font-medium"
						style={{
							color: !isDark
								? `color-mix(in srgb, ${itemColor} 70%, var(--foreground))`
								: itemColor,
						}}
					>
						{messageToString(item.name, locale)}
					</p>
				</div>

				{favoriteType && (
					<button
						className={`cursor-pointer items-center justify-center rounded-full p-1 transition-all hover:-rotate-16 hover:bg-yellow-300/20 ${
							isFav ? 'bg-yellow-200/20' : ''
						}`}
						onClick={(e) => {
							e.stopPropagation()
							toggleFavorite(favoriteType, item.id)
						}}
						type="button"
					>
						<Icon
							className={`text-xl ${
								isFav ? 'text-warning' : 'text-neutral-100'
							}`}
							icon="lucide:star"
						/>
					</button>
				)}
			</div>
		</div>
	)
}
export function ItemsList({
	items,
	locale,
	query,
	onSelectItem,
	selectedItemId,
	className,
	favoriteType,
	showFavorites = true,
	preserveOrder = false,
	minLength = 2,
	emptyText,
}: ItemsListProps) {
	const parentRef = useRef<HTMLDivElement>(null)
	const { isFavorite, toggleFavorite, favorites } = useFavoritesStore()
	const { resolvedTheme } = useTheme()
	const isDark = resolvedTheme === 'dark'

	const { filteredEntries } = useFuseSearch<Item>(items, query ?? '', {
		getName: (item) => messageToString(item.name, locale),
		getKey: (item) => `${item.category}/${item.id}`,
		locale,
		minLength,
	})

	const searchedItems = useMemo(() => {
		const q = (query ?? '').trim()
		if (!q) return items

		if (q.length < minLength) {
			const qLower = q.toLowerCase()
			return items.filter((it) =>
				messageToString(it.name, locale).toLowerCase().includes(qLower)
			)
		}

		return filteredEntries
	}, [query, items, filteredEntries, locale, minLength])

	const favoriteIdSet = useMemo(() => {
		if (!showFavorites || !favoriteType) return null
		return new Set(
			favorites
				.filter((f) => f.type === favoriteType)
				.map((f) => f.itemId)
		)
	}, [favorites, showFavorites, favoriteType])

	const sortedItems = useMemo(() => {
		if (preserveOrder) {
			const matches = new Set(searchedItems.map((item) => item.id))
			return items.filter((item) => matches.has(item.id))
		}
		return [...searchedItems].sort((a, b) => {
			if (favoriteIdSet) {
				const aFav = favoriteIdSet.has(a.id)
				const bFav = favoriteIdSet.has(b.id)
				if (aFav && !bFav) return -1
				if (!aFav && bFav) return 1
			}

			const aPriority = colorPriority[a.color as InfoColor] ?? 0
			const bPriority = colorPriority[b.color as InfoColor] ?? 0
			return bPriority - aPriority
		})
	}, [
		searchedItems,
		favoriteIdSet,
		preserveOrder,
		items,
	])

	const virtualizer = useVirtualizer({
		count: sortedItems.length,
		getScrollElement: () => parentRef.current,
		estimateSize: () => ITEM_HEIGHT,
		getItemKey: (index) => sortedItems[index]?.id ?? index,
		overscan: 6,
	})

	return (
		<div className="h-full min-h-0 w-full">
			{emptyText && sortedItems.length === 0 ? (
				<p className="text-foreground flex h-full items-center justify-center text-sm font-medium">
					{emptyText}
				</p>
			) : (
				<div
					className={cn(
						'w-full overflow-auto mask-y-from-97% mask-y-to-100%',
						className
					)}
					ref={parentRef}
				>
					<div
						style={{
							height: `${virtualizer.getTotalSize()}px`,
							width: '100%',
							position: 'relative',
						}}
					>
						{virtualizer.getVirtualItems().map((virtualRow) => {
							const item = sortedItems[virtualRow.index]

							return (
								<div
									data-index={virtualRow.index}
									key={item.id}
									style={{
										position: 'absolute',
										top: 0,
										left: 0,
										width: '100%',
										transform: `translateY(${virtualRow.start}px)`,
									}}
								>
									<Row
										favoriteType={favoriteType}
										isDark={isDark}
										isFavorite={isFavorite}
										item={item}
										locale={locale}
										onSelectItem={onSelectItem}
										selectedItemId={selectedItemId}
										toggleFavorite={toggleFavorite}
									/>
								</div>
							)
						})}
					</div>
				</div>
			)}
		</div>
	)
}
