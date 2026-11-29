'use client'

import { Icon } from '@iconify/react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { mtsExtended } from '@/app/fonts'
import { CLink } from '@/components/ui/Link'
import { getLocale } from '@/lib/getLocale'
import { InfoColor, type Item, infoColorMap } from '@/types/item.type'
import { getCategoryLabel, messageToString } from '@/utils/itemUtils'

type Props = {
	item: Item
	path: string[]
}

export default function AuctionHeader({ item, path }: Props) {
	const t = useTranslations()
	const locale = getLocale()

	const name = messageToString(item.name, locale) || item.id
	const category = getCategoryLabel(item, locale)
	const color = infoColorMap[item.color as InfoColor] || InfoColor.DEFAULT
	const iconUrl = `https://cdn.stalhub.dev/db/icons/${path.join('/')}.png`

	return (
		<header className="relative flex flex-col gap-5 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
			<div className="flex min-w-0 items-center gap-4">
				<Image
					alt={name}
					className="drop-shadow-lg"
					height={64}
					src={iconUrl}
					width={64}
				/>

				<div className="flex flex-col gap-0">
					<h1
						className={`${mtsExtended.className} text-2xl font-semibold wrap-break-word sm:line-clamp-none sm:truncate sm:text-3xl`}
						style={{ color }}
						title={name}
					>
						{name}
					</h1>
					<span className="text-muted-foreground text-[11px] tracking-widest">
						{category}
					</span>
				</div>
			</div>

			<div className="flex shrink-0 flex-wrap items-center gap-2">
				<CLink
					className="gap-2"
					href={`/items/${path.join('/')}`}
					size="md"
					variant="secondary"
				>
					<Icon className="text-lg" icon="lucide:arrow-left" />
					{t('items.auction.openItem')}
				</CLink>
			</div>
		</header>
	)
}
