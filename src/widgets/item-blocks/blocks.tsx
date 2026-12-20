'use client'

import { useTranslations } from 'next-intl'
import React from 'react'
import { Accordion } from '@/components/ui'
import { Card } from '@/components/app-ui/card'
import Input from '@/components/app-ui/input'
import type {
	GroupedBlock,
	InfoBlock,
	InfoElement,
	Locale,
	Message,
	TextInfoBlock,
} from '@/entities/items'
import { cn } from '@/shared/lib/cn'
import type { AccordionItem } from '@/types/ui/accordion.type'
import { type ListLikeBlock, messageToString } from '@/utils/itemUtils'
import type { StatOverride } from './attachments/attachmentStats'
import { getElementKeys, HIDDEN_KEYS } from './hiddenKeys'
import InfoElementRenderer from './InfoRenderer'

export const TextBlock: React.FC<{ block: TextInfoBlock; locale: Locale }> = ({
	block,
	locale,
}) => {
	const keys = [block.title, block.text]
		.filter((msg): msg is Message => !!msg)
		.flatMap((msg) => (msg.type === 'translation' ? [msg.key] : []))

	if (keys.some((k) => HIDDEN_KEYS.has(k))) return null

	const text = messageToString(block.text, locale)
	if (!text) return null

	return (
		<p className="space-y-2 text-center font-medium">
			{text.split('\\n\\n').map((line, i) => (
				<React.Fragment key={i}>
					{line}
					<br />
				</React.Fragment>
			))}
		</p>
	)
}

export const NumericVariantsCard: React.FC<{
	numericVariants: number
	onChange: (v: number) => void
	withCard?: boolean
}> = ({ numericVariants, onChange, withCard = true }) => {
	const t = useTranslations()

	const content = (
		<div className="flex items-center justify-between">
			<p className="text-lg font-medium">{t('ui.input_sharpening')}</p>
			<Input
				className="m-1 w-fit px-2 py-2"
				max={15}
				min={0}
				onChange={(e) => onChange(Number(e.target.value))}
				type="number"
				value={numericVariants}
			/>
		</div>
	)

	return withCard ? (
		<Card.Root className="py-1">{content}</Card.Root>
	) : (
		content
	)
}

export const hasVisibleElements = (block: ListLikeBlock): boolean => {
	if (!Array.isArray(block.elements) || block.elements.length === 0)
		return false
	if (block.title?.type === 'translation' && HIDDEN_KEYS.has(block.title.key))
		return false
	return block.elements.some((el) => {
		const keys = getElementKeys(el)
		return !keys.some((k) => HIDDEN_KEYS.has(k))
	})
}

export const ListBlock: React.FC<{
	numericVariants: number
	block: ListLikeBlock
	locale: Locale
	statOverrides?: Map<string, StatOverride>
	withCard?: boolean
	className?: string
}> = ({
	block,
	locale,
	numericVariants,
	statOverrides,
	withCard = true,
	className,
}) => {
	if (!hasVisibleElements(block)) return null

	const content = (
		<>
			{messageToString(block.title, locale) && (
				<p className="text-[13px] font-medium">
					{messageToString(block.title, locale)}
				</p>
			)}

			<BlockRows
				block={block}
				className={className}
				locale={locale}
				numericVariants={numericVariants}
				statOverrides={statOverrides}
			/>
		</>
	)

	return withCard ? <Card.Root>{content}</Card.Root> : content
}

type GroupedBlockProps = {
	numericVariants: number
	block: GroupedBlock
	locale: Locale
	statOverrides?: Map<string, StatOverride>
	withCard?: boolean
}

const MISC_LABELS: Record<Locale, string> = {
	ru: 'Прочее',
	en: 'Miscellaneous',
	es: 'Otros',
	fr: 'Divers',
	ko: '기타',
}

const getBlockTitle = (block: ListLikeBlock, locale: Locale): string =>
	messageToString(block.title, locale).trim()

const getVisibleElements = (block: ListLikeBlock): InfoElement[] => {
	if (!Array.isArray(block.elements)) return []
	return block.elements.filter((el) => {
		const keys = getElementKeys(el)
		return !keys.some((k) => HIDDEN_KEYS.has(k))
	})
}

type BlockRowsProps = {
	numericVariants: number
	block: ListLikeBlock
	locale: Locale
	statOverrides?: Map<string, StatOverride>
	className?: string
}

const BlockRows: React.FC<BlockRowsProps> = ({
	block,
	locale,
	numericVariants,
	statOverrides,
	className,
}) => (
	<div className={cn('space-y-0.5', className)}>
		{getVisibleElements(block).map((el, i) => (
			<InfoElementRenderer
				el={el}
				key={i}
				locale={locale}
				numericVariants={numericVariants}
				statOverrides={statOverrides}
			/>
		))}
	</div>
)

type BlockAccordionProps = BlockRowsProps & {
	itemKey: string
	title?: string
}

const BlockAccordion: React.FC<BlockAccordionProps> = ({
	itemKey,
	title,
	...rowsProps
}) => {
	const header =
		title?.trim() || MISC_LABELS[rowsProps.locale] || MISC_LABELS.en
	const items: AccordionItem[] = [
		{
			key: itemKey,
			title: header,
			content: <BlockRows {...rowsProps} />,
		},
	]
	return (
		<Accordion
			className="bg-card ring-primary/30 rounded-lg px-2 ring-2"
			items={items}
			selectionMode="multiple"
			size="sm"
			titleClass="px-0"
			variant={'ghost'}
		/>
	)
}

/**
 * Game tooltips ship two layout modes per grouped block: compact and detailed,
 * and the compact content is always a subset of the detailed one. Rendering
 * both would show every stat twice, so compact lists that are fully covered
 * by the detailed lists are skipped.
 */
const translationKey = (msg: unknown): string | null =>
	typeof msg === 'object' &&
	msg !== null &&
	'type' in msg &&
	msg.type === 'translation'
		? ((msg as { key?: string }).key ?? null)
		: null

const elementSignature = (el: InfoElement): string =>
	JSON.stringify([
		el.type,
		'name' in el ? translationKey(el.name) : null,
		'key' in el ? translationKey(el.key) : null,
		'value' in el ? (el.value ?? null) : null,
		'min' in el ? el.min : null,
		'max' in el ? el.max : null,
		'limit' in el ? el.limit : null,
	])

const compactCoveredByDetailed = (
	compact: ListLikeBlock[],
	detailed: ListLikeBlock[]
): boolean => {
	if (compact.length === 0 || detailed.length === 0) return false
	const detailedKeys = new Set(
		detailed.flatMap((b) => (b.elements ?? []).map(elementSignature))
	)
	return compact
		.flatMap((b) => b.elements ?? [])
		.every((el) => detailedKeys.has(elementSignature(el)))
}

export const GroupedBlockView: React.FC<GroupedBlockProps> = ({
	block,
	locale,
	numericVariants,
	statOverrides,
	withCard = true,
}) => {
	const compactAll = (block.compact ?? []).filter(hasVisibleElements)
	const detailed = (block.detailed ?? []).filter(hasVisibleElements)
	const compact = compactCoveredByDetailed(compactAll, detailed)
		? []
		: compactAll

	if (compact.length === 0 && detailed.length === 0) return null

	const content = (
		<>
			{compact.map((b, i) =>
				getBlockTitle(b, locale) ? (
					<BlockAccordion
						block={b}
						itemKey={`compact-${i}`}
						key={`compact-${i}`}
						locale={locale}
						numericVariants={numericVariants}
						statOverrides={statOverrides}
						title={getBlockTitle(b, locale)}
					/>
				) : (
					<ListBlock
						block={b}
						key={`compact-${i}`}
						locale={locale}
						numericVariants={numericVariants}
						statOverrides={statOverrides}
						withCard={withCard}
					/>
				)
			)}
			{detailed.map((b, i) => (
				<BlockAccordion
					block={b}
					itemKey={`detailed-${i}-${getBlockTitle(b, locale)}`}
					key={`detailed-${i}`}
					locale={locale}
					numericVariants={numericVariants}
					statOverrides={statOverrides}
					title={getBlockTitle(b, locale)}
				/>
			))}
		</>
	)

	return content
}

type InfoBlocksRendererProps = {
	infoBlocks: InfoBlock[]
	locale: Locale
	numericVariants: number
	statOverrides?: Map<string, StatOverride>
}

/**
 * Ordered renderer for stat blocks.
 * `text` / `damage` blocks are rendered elsewhere and skipped here.
 * Untitled head blocks stay as plain cards; every titled block becomes
 * its own collapsible accordion category. Blocks after a top-level
 * `show-all-toggle` marker are all collapsed into per-category accordions.
 */
export const InfoBlocksRenderer: React.FC<InfoBlocksRendererProps> = ({
	infoBlocks,
	locale,
	numericVariants,
	statOverrides,
}) => {
	if (!Array.isArray(infoBlocks) || infoBlocks.length === 0) return null

	const toggleIndex = infoBlocks.findIndex(
		(b) => b?.type === 'show-all-toggle'
	)
	const head =
		toggleIndex === -1 ? infoBlocks : infoBlocks.slice(0, toggleIndex)
	const tail = toggleIndex === -1 ? [] : infoBlocks.slice(toggleIndex + 1)

	const renderHeadBlock = (block: InfoBlock, key: string) => {
		if (!block) return null
		if (block.type === 'list' || block.type === 'addStat') {
			if (!hasVisibleElements(block)) return null
			const title = getBlockTitle(block, locale)
			return title ? (
				<BlockAccordion
					block={block}
					itemKey={key}
					key={key}
					locale={locale}
					numericVariants={numericVariants}
					statOverrides={statOverrides}
					title={title}
				/>
			) : (
				<ListBlock
					block={block}
					key={key}
					locale={locale}
					numericVariants={numericVariants}
					statOverrides={statOverrides}
				/>
			)
		}
		if (block.type === 'grouped') {
			const hasVisible =
				(block.compact ?? []).some(hasVisibleElements) ||
				(block.detailed ?? []).some(hasVisibleElements)
			if (!hasVisible) return null
			return (
				<GroupedBlockView
					block={block}
					key={key}
					locale={locale}
					numericVariants={numericVariants}
					statOverrides={statOverrides}
				/>
			)
		}
		return null
	}

	const renderTailBlock = (block: InfoBlock, key: string) => {
		if (!block) return null
		if (block.type === 'list' || block.type === 'addStat') {
			if (!hasVisibleElements(block)) return null
			return (
				<BlockAccordion
					block={block}
					itemKey={key}
					key={key}
					locale={locale}
					numericVariants={numericVariants}
					statOverrides={statOverrides}
					title={getBlockTitle(block, locale)}
				/>
			)
		}
		if (block.type === 'grouped') {
			const hasVisible =
				(block.compact ?? []).some(hasVisibleElements) ||
				(block.detailed ?? []).some(hasVisibleElements)
			if (!hasVisible) return null
			return (
				<GroupedBlockView
					block={block}
					key={key}
					locale={locale}
					numericVariants={numericVariants}
					statOverrides={statOverrides}
				/>
			)
		}
		return null
	}

	return (
		<>
			{head.map((block, i) => renderHeadBlock(block, `head-${i}`))}
			{tail.map((block, i) => renderTailBlock(block, `tail-${i}`))}
		</>
	)
}
