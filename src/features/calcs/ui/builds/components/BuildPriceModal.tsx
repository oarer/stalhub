'use client'

import { Icon } from '@iconify/react'
import { useQuery } from '@tanstack/react-query'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { CheckBox } from '@/components/ui/CheckBox'
import { Divider } from '@/components/ui/Divider'
import { Modal } from '@/components/ui/Modal'
import { Tooltip } from '@/components/ui/Tooltip'
import { useBuildStore } from '@/entities/build'
import type { Item } from '@/entities/items'
import { InfoColor, infoColorMap, itemsQueries } from '@/entities/items'
import {
	artPriceKey,
	formatArtPrice,
	useBuildPrices,
} from '@/hooks/useBuildPrices'
import { formatDate } from '@/lib/date'
import { getLocale } from '@/lib/getLocale'
import { getItemIcon } from '@/lib/itemIcon'
import { useVisibleItems } from '@/lib/unoItems'
import { artQualityToQualityIndex } from '@/utils/artUtils'
import { messageToString } from '@/utils/itemUtils'

export default function BuildPriceModal() {
	const t = useTranslations()
	const locale = getLocale()
	const arts = useBuildStore((s) => s.build.arts)
	const { priceMap, isLoading, isError, updatedAt } = useBuildPrices()

	const { data: itemsData } = useQuery(itemsQueries.get({ type: 'artefact' }))
	const items = (useVisibleItems(itemsData as Item[] | undefined) ??
		[]) as Item[]

	const itemsMap = useMemo(
		() => new Map(items.map((i) => [i.id, i])),
		[items]
	)

	const rows = useMemo(
		() =>
			arts
				.map((art) => {
					const item = itemsMap.get(art.item_id)
					if (!item) return null

					const key = artPriceKey(
						art.item_id,
						artQualityToQualityIndex[art.quality_class] ?? 0,
						art.potential ?? 0
					)
					const price = priceMap[key]

					return { art, item, price }
				})
				.filter((r): r is NonNullable<typeof r> => r !== null),
		[arts, itemsMap, priceMap]
	)

	const [excludedIds, setExcludedIds] = useState<Set<string>>(new Set())

	const toggleExcluded = (instanceId: string) => {
		setExcludedIds((prev) => {
			const next = new Set(prev)
			if (next.has(instanceId)) next.delete(instanceId)
			else next.add(instanceId)
			return next
		})
	}

	const fullTotal = useMemo(
		() =>
			rows.reduce(
				(sum, r) =>
					r.price?.price != null ? sum + r.price.price : sum,
				0
			),
		[rows]
	)

	const excludedTotal = useMemo(
		() =>
			rows.reduce(
				(sum, r) =>
					excludedIds.has(r.art.instance_id) && r.price?.price != null
						? sum + r.price.price
						: sum,
				0
			),
		[rows, excludedIds]
	)

	const total = fullTotal - excludedTotal

	return (
		<Modal.Root>
			<Modal.Trigger asChild className="flex gap-2 rounded-lg p-2.5">
				<Button variant="secondary">
					<Icon className="text-xl" icon="lucide:coins" />
				</Button>
			</Modal.Trigger>
			<Modal.Content className="max-w-md" fullScreen={false}>
				<Modal.Header>
					<Modal.Title className="flex items-center gap-2">
						<Icon className="text-lg" icon="lucide:coins" />
						{t('build.price_total')}
					</Modal.Title>
				</Modal.Header>
				<Modal.Body>
					{isLoading ? (
						<p className="text-muted-foreground py-8 text-center">
							…
						</p>
					) : isError ? (
						<p className="text-muted-foreground py-8 text-center">
							{t('build.price_unavailable')}
						</p>
					) : rows.length === 0 ? (
						<p className="text-foreground py-8 text-center">
							{t('build.price_empty')}
						</p>
					) : (
						<div className="flex flex-col gap-2">
							{rows.map(({ art, item, price }) => {
								const colorHex =
									infoColorMap[art.quality_class] ??
									InfoColor.DEFAULT
								const isExcluded = excludedIds.has(
									art.instance_id
								)

								return (
									<div
										className={`bg-accent/60 flex items-center justify-between gap-3 rounded-lg px-3 py-2 transition-opacity ${
											isExcluded ? 'opacity-40' : ''
										}`}
										key={art.instance_id}
										style={{
											backgroundColor: `${colorHex}22`,
										}}
									>
										<div className="flex min-w-0 items-center gap-2">
											<CheckBox
												checked={!isExcluded}
												className="shrink-0"
												onCheckedChange={() =>
													toggleExcluded(
														art.instance_id
													)
												}
												size="sm"
												title={t(
													'build.price_exclude_hint'
												)}
											/>
											<Image
												alt={messageToString(
													item.name,
													locale
												)}
												height={28}
												src={`https://cdn.stalhub.dev/db${getItemIcon(item)}`}
												width={28}
											/>
											<div className="flex min-w-0 flex-col">
												<p
													className="truncate text-sm font-medium"
													style={{ color: colorHex }}
												>
													{messageToString(
														item.name,
														locale
													)}
												</p>
												<p
													className={`text-muted-foreground font-mono text-xs font-medium`}
												>
													{art.percent}%
													{art.potential > 0
														? ` · +${art.potential}`
														: ''}
												</p>
											</div>
										</div>
										<div className="flex shrink-0 items-center gap-1">
											{isExcluded &&
											price?.price != null ? (
												<span className="text-muted-foreground font-mono text-sm font-semibold line-through">
													{formatArtPrice(
														price.price
													)}
													₽
												</span>
											) : (
												price?.price != null && (
													<>
														{price.source ===
															'estimate' && (
															<Tooltip.Root>
																<Tooltip.Trigger>
																	≈
																</Tooltip.Trigger>
																<Tooltip.Content>
																	{t(
																		'build.price_estimate_hint'
																	)}
																</Tooltip.Content>
															</Tooltip.Root>
														)}
														<span
															className={`text-primary font-mono text-sm font-semibold`}
														>
															{formatArtPrice(
																price.price
															)}
															₽
														</span>
													</>
												)
											)}
											{price?.price == null && (
												<span className="text-foreground text-sm">
													—
												</span>
											)}
										</div>
									</div>
								)
							})}
						</div>
					)}
				</Modal.Body>
				{!isLoading && !isError && rows.length > 0 && (
					<>
						<Divider />
						<div className="flex flex-col gap-2 px-1 py-3">
							{excludedTotal > 0 && (
								<>
									<div className="flex items-center justify-between text-sm">
										<p className="text-muted-foreground">
											{t('build.price_full')}
										</p>
										<p className="text-muted-foreground font-mono font-medium">
											{formatArtPrice(fullTotal)}₽
										</p>
									</div>
									<div className="flex items-center justify-between text-sm">
										<p className="text-muted-foreground">
											{t('build.price_subtracted')}
										</p>
										<p className="font-mono font-medium text-red-400">
											−{formatArtPrice(excludedTotal)}₽
										</p>
									</div>
								</>
							)}
							<div className="flex items-center justify-between">
								<p className="font-medium">
									{t('build.price_total')}
								</p>
								<p
									className={`text-primary font-mono text-xl font-semibold`}
								>
									{formatArtPrice(total)}₽
								</p>
							</div>
							{updatedAt && (
								<p
									className={`text-foreground font-mono text-xs font-medium`}
								>
									{t('build.price_updated')}{' '}
									{formatDate(updatedAt, 'datetime')}
								</p>
							)}
						</div>
					</>
				)}
			</Modal.Content>
		</Modal.Root>
	)
}
