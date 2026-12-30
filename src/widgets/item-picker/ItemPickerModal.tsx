'use client'

import { Icon } from '@iconify/react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useTheme } from 'next-themes'
import type { ReactNode } from 'react'
import { useMemo, useState } from 'react'
import { Button } from '@/components/app-ui/button'
import { Combobox, type ComboboxOption } from '@/components/app-ui/combobox'
import Input from '@/components/app-ui/input'
import { Modal } from '@/components/ui'
import type { Item, Locale } from '@/entities/items'
import { type InfoColor, infoColorMap } from '@/entities/items'
import { getItemIcon } from '@/lib/itemIcon'
import { cn } from '@/shared/lib/cn'
import type { FavoriteType } from '@/stores/useFavorites.store'
import { collectListBlocks, messageToString } from '@/utils/itemUtils'
import { ListBlock } from '@/widgets/item-blocks'
import { ItemsList } from '@/widgets/items-list'

export type StatFilterGroup = {
	label: string
	options: ComboboxOption[]
	favoriteType?: FavoriteType
	values: string[]
	onValuesChange: (values: string[]) => void
}

function getStatFilterFavoriteType(
	group: StatFilterGroup
): FavoriteType | undefined {
	if (group.favoriteType) return group.favoriteType
	if (group.label.endsWith('positive_stats')) return 'positive-effect'
	if (group.label.endsWith('negative_stats')) return 'negative-effect'
	return undefined
}

type ItemPickerModalProps = {
	showModal: boolean
	setShowModal: (open: boolean) => void
	previewId: string | null
	items: Item[]
	setPreviewId: (id: string | null) => void
	locale: Locale
	title: string
	emptyTitle: string
	favoriteType: FavoriteType
	searchLabel?: string
	actionLabel?: string
	onConfirm?: (itemId: string) => void
	children?: ReactNode
	listHeader?: ReactNode
	infoHeader?: ReactNode
	aside?: ReactNode
	contentClassName?: string
	statFilters?: StatFilterGroup[]
}

export function ItemPickerModal({
	showModal,
	setShowModal,
	previewId,
	items,
	setPreviewId,
	locale,
	title,
	emptyTitle,
	favoriteType,
	searchLabel = 'build.labels.default',
	actionLabel = 'modals.builds.pick',
	onConfirm,
	children,
	listHeader,
	infoHeader,
	aside,
	contentClassName,
	statFilters,
}: ItemPickerModalProps) {
	const t = useTranslations()
	const { resolvedTheme } = useTheme()
	const isDark = resolvedTheme === 'dark'

	const [filter, setFilter] = useState('')

	const selectedItem = useMemo(() => {
		return items.find((i) => i.id === previewId) ?? null
	}, [items, previewId])

	const reset = () => {
		setPreviewId(null)
		setFilter('')
	}

	return (
		<Modal.Root
			onOpenChange={(open) => {
				setShowModal(open)
				if (!open) reset()
			}}
			open={showModal}
		>
			<Modal.Content
				className={cn(
					'flex min-h-125 max-w-3xl flex-col',
					contentClassName
				)}
			>
				<Modal.Header>
					<Modal.Title>{t.has(title) ? t(title) : title}</Modal.Title>
				</Modal.Header>

				<Modal.Body className="flex min-h-0 flex-col gap-4 py-0">
					<Input
						className="w-full"
						label={searchLabel}
						onChange={(e) => setFilter(e.target.value)}
						type="text"
						value={filter}
					/>

					{statFilters && statFilters.length > 0 && (
						<div className="flex flex-wrap gap-2">
							{statFilters.map((group, i) => (
								<div className="min-w-40 flex-1" key={i}>
									<Combobox
										favoriteType={getStatFilterFavoriteType(
											group
										)}
										multiple
										onValuesChange={group.onValuesChange}
										options={group.options}
										placeholder={group.label}
										translateOptions={false}
										values={group.values}
										zIndex={99999999}
									/>
								</div>
							))}
						</div>
					)}

					<div
						className={cn(
							'relative grid min-h-0 grid-cols-1 gap-4',
							aside
								? 'md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_18rem]'
								: 'md:grid-cols-[50%_50%]'
						)}
					>
						<div className="flex w-full flex-col gap-2">
							{listHeader}
							<ItemsList
								className="max-h-[72dvh] sm:h-95"
								emptyText={t('build.labels.not_found')}
								favoriteType={favoriteType}
								items={items}
								locale={locale}
								onSelectItem={(itemId) => setPreviewId(itemId)}
								preserveOrder={statFilters?.some(
									(group) => group.values.length > 0
								)}
								query={filter}
								selectedItemId={previewId}
							/>
						</div>

						<div
							className={cn(
								'bg-card flex h-full min-h-0 w-full flex-col justify-between gap-3 overflow-hidden px-3 py-3',
								selectedItem
									? 'fixed inset-0 z-50 md:static md:flex'
									: 'hidden md:flex'
							)}
						>
							{infoHeader}

							<div className="flex items-center justify-between gap-2">
								<div
									className={cn(
										'flex items-center gap-2',
										!selectedItem && 'w-full justify-center'
									)}
								>
									{selectedItem ? (
										<>
											<Button
												className="px-2 md:hidden"
												onClick={() =>
													setPreviewId(null)
												}
												variant="ghost"
											>
												<Icon
													className="text-lg"
													icon="lucide:chevron-left"
												/>
											</Button>

											<Image
												alt={messageToString(
													selectedItem.name,
													locale
												)}
												className="size-12 object-contain"
												height={48}
												src={`https://cdn.stalhub.dev/db${getItemIcon(selectedItem)}`}
												width={48}
											/>

											<h2
												className="text-md"
												style={{
													color: !isDark
														? `color-mix(in srgb, ${
																infoColorMap[
																	selectedItem.color as InfoColor
																]
															} 70%, var(--foreground))`
														: infoColorMap[
																selectedItem.color as InfoColor
															],
												}}
											>
												{messageToString(
													selectedItem.name,
													locale
												)}
											</h2>
										</>
									) : (
										<h2 className="text-foreground">
											{t(emptyTitle)}
										</h2>
									)}
								</div>
							</div>

							<div className="max-h-full flex-1 overflow-y-auto md:max-h-56">
								<div className="flex flex-col gap-3">
									{children ??
										collectListBlocks(
											selectedItem?.infoBlocks
										)
											.filter(
												(b) =>
													Array.isArray(b.elements) &&
													b.elements.length > 0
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
							</div>

							{selectedItem && (
								<Button
									className="justify-center"
									disabled={!previewId}
									onClick={() =>
										previewId && onConfirm?.(previewId)
									}
									variant="bordered"
								>
									{t(actionLabel)}
								</Button>
							)}
						</div>

						{aside && (
							<div className="bg-card flex h-full min-h-0 w-full flex-col overflow-hidden px-3 py-3">
								{aside}
							</div>
						)}
					</div>
				</Modal.Body>
			</Modal.Content>
		</Modal.Root>
	)
}
