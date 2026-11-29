'use client'

import { Icon } from '@iconify/react'
import { useQuery, useSuspenseQuery } from '@tanstack/react-query'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useEffect, useMemo, useState } from 'react'
import { mtsExtended } from '@/app/fonts'
import { Card } from '@/components/ui/Card'
import { CLink } from '@/components/ui/Link'
import { getLocale } from '@/lib/getLocale'
import { itemQueries } from '@/queries/item/item.queries'
import { useModulesStore } from '@/stores/useModules.store'
import {
	type DamageDistanceInfoBlock,
	type InfoBlock,
	InfoColor,
	infoColorMap,
	type Message,
	type TextInfoBlock,
} from '@/types/item.type'
import {
	collectListBlocks,
	getCategoryLabel,
	isNumericVariantsBlock,
	messageToString,
} from '@/utils/itemUtils'
import { DamageChart } from '../calcs/ttk/components/DamageChart'
import AttachmentsBuilder from './components/attachments/AttachmentsBuilder'
import {
	computeStatOverrides,
	type StatOverride,
} from './components/attachments/attachmentStats'
import {
	InfoBlocksRenderer,
	NumericVariantsCard,
	TextBlock,
} from './components/blocks'
import { ItemComparison } from './components/ItemComparison'
import Barter from './components/tabs/Barter'

const messageKey = (message: Message): string =>
	message.type === 'translation' ? message.key : message.text

type ItemsViewProps = { path: string[]; id: string; githubUrl: string }

export default function ItemsView({ path, id, githubUrl }: ItemsViewProps) {
	const [numericVariants, setNumericVariants] = useState<number>(0)
	const [selected, setSelected] = useState<Record<string, string>>({})
	const locale = getLocale()
	const t = useTranslations()

	const modulesLoad = useModulesStore((s) => s.load)

	useEffect(() => {
		modulesLoad()
	}, [modulesLoad])

	const iconUrl = `https://cdn.stalhub.dev/db/icons/${path.join('/')}.png`

	const { data } = useSuspenseQuery(itemQueries.byGithubUrl(githubUrl))

	const { data: barter } = useSuspenseQuery(itemQueries.barter(id))

	const hasBarter =
		(barter?.recipes?.length ?? 0) > 0 || (barter?.used_in?.length ?? 0) > 0

	const isWeapon = data.category.startsWith('weapon/')

	const { data: attachmentsData } = useQuery({
		...itemQueries.attachments(id),
		enabled: isWeapon,
	})

	const attachments = attachmentsData?.attachments ?? []

	const selectedAttachments = useMemo(
		() =>
			Object.values(selected)
				.map((selectedId) =>
					attachments.find((a) => a.id === selectedId)
				)
				.filter((a): a is NonNullable<typeof a> => a !== undefined),
		[selected, attachments]
	)

	const statOverrides = useMemo<Map<string, StatOverride>>(
		() => computeStatOverrides(data, selectedAttachments),
		[data, selectedAttachments]
	)

	const handleSelect = (category: string, attachmentId: string) => {
		setSelected((prev) => {
			if (prev[category] === attachmentId) {
				const { [category]: _, ...rest } = prev
				return rest
			}

			return { ...prev, [category]: attachmentId }
		})
	}

	const categoryLabel = getCategoryLabel(data, locale)

	const damageBlocks = useMemo(() => {
		const counts = new Map<string, number>()

		return data.infoBlocks
			.filter(
				(block): block is DamageDistanceInfoBlock =>
					block.type === 'damage'
			)
			.map((block) => {
				const base = [
					block.startDamage,
					block.damageDecreaseStart,
					block.endDamage,
					block.damageDecreaseEnd,
					block.maxDistance,
				].join(':')
				const occurrence = counts.get(base) ?? 0
				counts.set(base, occurrence + 1)

				return { block, key: `${base}#${occurrence}` }
			})
	}, [data.infoBlocks])

	const numericVariantBlocks = useMemo(() => {
		const counts = new Map<string, number>()

		return collectListBlocks(data.infoBlocks)
			.filter((block) => block.elements.some(isNumericVariantsBlock))
			.map((block) => {
				const base = messageKey(block.title)
				const occurrence = counts.get(base) ?? 0
				counts.set(base, occurrence + 1)

				return { block, key: `${base}#${occurrence}` }
			})
	}, [data.infoBlocks])

	const textBlocks = useMemo(() => {
		const counts = new Map<string, number>()

		return data.infoBlocks
			.filter(
				(b: InfoBlock): b is TextInfoBlock =>
					b.type === 'text' &&
					(!!messageToString(b.title, locale) ||
						!!messageToString(b.text, locale))
			)
			.map((block) => {
				const base = `${messageKey(block.title)}:${messageKey(block.text)}`
				const occurrence = counts.get(base) ?? 0
				counts.set(base, occurrence + 1)

				return { block, key: `${base}#${occurrence}` }
			})
	}, [data.infoBlocks, locale])

	return (
		<section className="mx-auto grid max-w-360 grid-cols-1 flex-col gap-8 px-4 pt-32 pb-12 md:px-8 lg:grid-cols-[60%_40%] lg:pt-36">
			<div className="space-y-4">
				<Card.Root>
					<Card.Header className="space-y-4">
						<Card.Title className="mx-auto">
							<Image
								alt={
									messageToString(data.name, locale) || 'item'
								}
								height={128}
								src={iconUrl}
								width={128}
							/>
						</Card.Title>

						<div className="space-y-2 text-center">
							<h1
								className={`${mtsExtended.className} text-xl font-semibold`}
								style={{
									color:
										infoColorMap[data.color as InfoColor] ||
										InfoColor.DEFAULT,
								}}
							>
								{messageToString(data.name, locale) || data.id}
							</h1>
							<p className="text-foreground text-sm font-medium">
								{categoryLabel}
							</p>
						</div>
					</Card.Header>

					<Card.Description className="py-3">
						{textBlocks.map(({ block, key }) => (
							<TextBlock
								block={block}
								key={key}
								locale={locale}
							/>
						))}
					</Card.Description>

					<ItemComparison
						initialSharpening={numericVariants}
						item={data}
					/>
				</Card.Root>

				<div className="flex flex-col gap-4">
					<Card.Root className="border-primary/20 relative overflow-hidden">
						<Card.Content className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
							<div className="flex items-center gap-3">
								<span className="bg-primary/15 text-primary flex size-11 shrink-0 items-center justify-center rounded-xl">
									<Icon
										className="text-2xl"
										icon="lucide:gavel"
									/>
								</span>
								<div>
									<p className="text-muted-foreground text-xs font-semibold tracking-widest uppercase">
										{t('items.auction.title')}
									</p>
									<p className="text-foreground text-sm font-medium">
										{t('items.auction.cta')}
									</p>
								</div>
							</div>
							<CLink
								className="shrink-0 gap-2"
								href={`/items/auction/${path.join('/')}`}
								size="md"
								variant="primary"
							>
								<Icon
									className="text-lg"
									icon="lucide:arrow-right"
								/>
								{t('items.auction.open')}
							</CLink>
						</Card.Content>
					</Card.Root>

					{barter && hasBarter && (
						<div className="space-y-3">
							<h2 className="text-foreground text-lg font-semibold">
								{t('barter.currency_options.barter')}
							</h2>
							<Barter data={barter} />
						</div>
					)}

					{damageBlocks.map(({ block, key }) => (
						<DamageChart block={block} key={key} />
					))}
				</div>
			</div>

			<div className="space-y-4">
				{isWeapon && (
					<AttachmentsBuilder
						attachments={attachments}
						onSelect={handleSelect}
						selected={selected}
					/>
				)}

				{numericVariantBlocks.map(({ key }) => (
					<NumericVariantsCard
						key={key}
						numericVariants={numericVariants}
						onChange={setNumericVariants}
					/>
				))}

				<InfoBlocksRenderer
					infoBlocks={data.infoBlocks}
					locale={locale}
					numericVariants={numericVariants}
					statOverrides={statOverrides}
				/>
			</div>
		</section>
	)
}
