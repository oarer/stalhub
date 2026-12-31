'use client'

import type { useTranslations } from 'next-intl'
import { forwardRef } from 'react'
import { mtsExtended } from '@/app/fonts'
import { Card } from '@/components/ui'
import { GITHUB_RAW_BASE } from '@/constants/github.const'
import type { BuyListItem } from '@/entities/buy'
import { infoColorMap, type Locale } from '@/entities/items'
import { getItemIcon } from '@/lib/itemIcon'
import type { ItemListing } from '@/types/api.type'

type BuyPngTemplateProps = {
	discord: string
	imageSources: Record<string, string>
	items: BuyListItem[]
	locale: Locale
	t: ReturnType<typeof useTranslations>
	title: string
}

export const getBuyIconUrl = (item: ItemListing): string =>
	`${GITHUB_RAW_BASE}${getItemIcon(item)}`

export const formatBuyPrice = (price: number | null): string =>
	new Intl.NumberFormat('ru-RU').format(price ?? 0)

export const BuyPngTemplate = forwardRef<HTMLDivElement, BuyPngTemplateProps>(
	function BuyPngTemplate(
		{ discord, imageSources, items, locale, t, title },
		ref
	) {
		return (
			<div className="dark bg-background w-7xl p-8 text-white" ref={ref}>
				<div className="mb-6 flex items-end justify-between gap-8">
					<h2
						className={`${mtsExtended.className} text-primary mb-6 max-w-190 text-3xl`}
					>
						{title || t('buy.title')}
					</h2>
					{discord ? (
						<div className="flex items-center gap-3">
							<p
								className={`text-foreground font-mono text-sm`}
							>
								{t('buy.discord')}
							</p>
							<p
								className={`border-border/70 bg-card text-primary rounded-2xl border px-4 py-1 font-mono text-sm`}
							>
								{discord}
							</p>
						</div>
					) : null}
				</div>

				{items.length === 0 ? (
					<Card.Root className="p-8 text-center font-mono">
						{t('buy.emptyTable')}
					</Card.Root>
				) : (
					<Card.Root className="overflow-hidden p-0">
						<div className="border-border/70 bg-card grid grid-cols-[3rem_1fr_14rem] items-center border-b px-4 py-2">
							<p
								className={`text-foreground font-mono text-xs uppercase`}
							>
								№
							</p>
							<p
								className={`text-foreground font-mono text-xs uppercase`}
							>
								{t('buy.item')}
							</p>
							<p
								className={`text-foreground text-right font-mono text-xs uppercase`}
							>
								{t('buy.price')}
							</p>
						</div>

						{items.map((entry, index) => {
							const name =
								entry.item.name?.[locale] ??
								entry.item.data ??
								'—'
							const color = infoColorMap[entry.item.color]

							return (
								<div
									className="border-border/70 bg-card/40 grid grid-cols-[3rem_1fr_14rem] items-center border-b px-4 py-2 last:border-b-0"
									key={entry.key}
								>
									<p
										className={`text-foreground font-mono text-sm`}
									>
										{index + 1}
									</p>
									<div className="flex min-w-0 items-center gap-4">
										<img
											alt={name}
											className="size-10 object-contain"
											decoding="sync"
											loading="eager"
											src={imageSources[entry.key]}
										/>
										<p
											className="truncate text-sm"
											style={{ color }}
										>
											{name}
										</p>
									</div>
									<p
										className={`text-primary text-right font-mono text-lg`}
									>
										{formatBuyPrice(entry.price)}₽
									</p>
								</div>
							)
						})}
					</Card.Root>
				)}

				<p
					className={`text-foreground/60 mt-6 text-center font-mono text-xs`}
				>
					stalhub.dev
				</p>
			</div>
		)
	}
)
