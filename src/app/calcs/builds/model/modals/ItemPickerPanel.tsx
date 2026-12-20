'use client'

import { Card } from '@/components/app-ui/card'
import { Combobox, type ComboboxOption } from '@/components/app-ui/combobox'
import Input from '@/components/app-ui/input'
import type { Item, Locale } from '@/entities/items'
import type { FavoriteType } from '@/stores/useFavorites.store'
import { ItemsList } from '@/widgets/items-list'

interface ItemPickerPanelProps {
	cardClassName?: string
	listClassName?: string
	favoriteType: FavoriteType
	items: Item[]
	locale: Locale
	filter: string
	onFilterChange: (value: string) => void
	effectOptions?: ComboboxOption[]
	effectFavoriteType?: FavoriteType
	selectedEffects?: string[]
	onSelectedEffectsChange?: (values: string[]) => void
	preserveOrder?: boolean
	onSelectItem: (itemId: string) => void
	selectedItemId?: string | null
}

export function ItemPickerPanel({
	cardClassName,
	listClassName,
	favoriteType,
	items,
	locale,
	filter,
	onFilterChange,
	effectOptions,
	effectFavoriteType = 'effect',
	selectedEffects,
	onSelectedEffectsChange,
	preserveOrder,
	onSelectItem,
	selectedItemId,
}: ItemPickerPanelProps) {
	return (
		<Card.Root className={cardClassName}>
			<Card.Header>
				<Input
					className="px-2 text-[14px]"
					label="ui.input_label"
					onChange={(e) => onFilterChange(e.target.value)}
					value={filter}
				/>
				{effectOptions && onSelectedEffectsChange && (
					<Combobox
						className="mt-2"
						favoriteType={effectFavoriteType}
						multiple
						onValuesChange={onSelectedEffectsChange}
						options={effectOptions}
						placeholder="build.labels.effects"
						translateOptions={false}
						values={selectedEffects ?? []}
						zIndex={999999}
					/>
				)}
			</Card.Header>

			<ItemsList
				className={listClassName}
				favoriteType={favoriteType}
				items={items}
				locale={locale}
				onSelectItem={onSelectItem}
				preserveOrder={preserveOrder}
				query={filter}
				selectedItemId={selectedItemId}
			/>
		</Card.Root>
	)
}
