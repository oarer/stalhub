import { Icon } from '@iconify/react'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { mtsExtended } from '@/app/fonts'
import { Card } from '@/components/app-ui/card'
import { GITHUB_RAW_BASE } from '@/constants/github.const'
import { infoColorMap } from '@/entities/items'
import { getLocaleServer } from '@/lib/getLocaleServer'
import {
	CATEGORY_FALLBACK_LABELS,
	CATEGORY_ICONS,
	CATEGORY_ORDER,
	itemCategory,
	itemHref,
	itemName,
} from '@/lib/itemCatalog'
import { getItemIcon } from '@/lib/itemIcon'
import type { ItemListing } from '@/types/api.type'

const PAGE_SIZE = 60
const LISTING_TTL = 60 * 60 * 1000

type SearchParams = Promise<{
	[key: string]: string | string[] | undefined
}>

let listingCache: { at: number; data: ItemListing[] } | null = null

async function getListing(): Promise<ItemListing[]> {
	if (listingCache && Date.now() - listingCache.at < LISTING_TTL) {
		return listingCache.data
	}

	try {
		const res = await fetch(`${GITHUB_RAW_BASE}/listing.json`, {
			cache: 'no-store',
		})
		if (!res.ok) return listingCache?.data ?? []
		const data: unknown = await res.json()
		const items = Array.isArray(data) ? (data as ItemListing[]) : []
		listingCache = { at: Date.now(), data: items }
		return items
	} catch {
		return listingCache?.data ?? []
	}
}

function readParam(value: string | string[] | undefined): string | undefined {
	if (Array.isArray(value)) return value[0]
	return value
}

function buildHref({
	category,
	q,
	page,
}: {
	category?: string
	q?: string
	page?: number
}): string {
	const params = new URLSearchParams()
	if (q) params.set('q', q)
	else if (category) params.set('category', category)
	if (page && page > 1) params.set('page', String(page))
	const query = params.toString()
	return query ? `/items?${query}` : '/items'
}

export async function generateMetadata({
	searchParams,
}: {
	searchParams: SearchParams
}): Promise<Metadata> {
	const sp = await searchParams
	const category = readParam(sp.category)
	const requestedPage = Number(readParam(sp.page))
	const page =
		Number.isFinite(requestedPage) && requestedPage > 1
			? Math.floor(requestedPage)
			: 1
	const label = category
		? (CATEGORY_FALLBACK_LABELS[category] ?? category)
		: undefined
	const canonicalParams = new URLSearchParams()
	if (category) canonicalParams.set('category', category)
	if (page > 1) canonicalParams.set('page', String(page))
	const canonicalQuery = canonicalParams.toString()
	const canonical = canonicalQuery ? `/items?${canonicalQuery}` : '/items'

	return {
		title: label
			? `${label} — каталог предметов StalZone · StalHub${
					page > 1 ? ` (стр. ${page})` : ''
				}`
			: 'Каталог предметов · StalHub',
		description: label
			? `Все предметы категории «${label}» в StalZone: характеристики, цены и переход к подробной информации.`
			: 'Поиск по предметам StalZone и быстрый переход к подробной информации.',
		alternates: { canonical },
	}
}

function ItemCard({
	item,
	locale,
	categoryLabel,
}: {
	item: ItemListing
	locale: Awaited<ReturnType<typeof getLocaleServer>>
	categoryLabel: string
}) {
	const name = itemName(item, locale)

	return (
		<Card.Link
			className="group h-full gap-0 overflow-hidden p-1 ring-1"
			href={itemHref(item)}
		>
			<div className="flex items-center gap-3 p-3">
				<div className="bg-muted/60 flex size-14 shrink-0 items-center justify-center rounded-xl p-1">
					<Image
						alt={name}
						className="size-12 object-contain transition-transform duration-300 group-hover:scale-110"
						height={48}
						loading="lazy"
						src={`https://cdn.stalhub.dev/db${getItemIcon(item)}`}
						width={48}
					/>
				</div>
				<div className="min-w-0 flex-1">
					<p
						className="truncate text-sm font-semibold"
						style={{ color: infoColorMap[item.color] }}
					>
						{name}
					</p>
					<p className="text-muted-foreground text-xs">
						{categoryLabel}
					</p>
				</div>
				<Icon
					className="text-muted-foreground shrink-0 transition-transform group-hover:translate-x-0.5"
					icon="lucide:arrow-up-right"
				/>
			</div>
		</Card.Link>
	)
}

export default async function ItemsCatalogPage({
	searchParams,
}: {
	searchParams: SearchParams
}) {
	const sp = await searchParams
	const category = readParam(sp.category)
	const q = readParam(sp.q)?.trim() ?? ''
	const requestedPage = Number(readParam(sp.page))
	const page =
		Number.isFinite(requestedPage) && requestedPage > 0
			? Math.floor(requestedPage)
			: 1

	const [listing, locale, t] = await Promise.all([
		getListing(),
		getLocaleServer(),
		getTranslations(),
	])

	const categoryLabel = (key: string) => {
		const labelKey = `items.catalog.categories.${key}`
		return t.has(labelKey)
			? t(labelKey)
			: (CATEGORY_FALLBACK_LABELS[key] ?? key)
	}

	const categories = (() => {
		const grouped = new Map<
			string,
			{ count: number; icon: string | null }
		>()
		for (const item of listing) {
			const key = itemCategory(item)
			const entry = grouped.get(key)
			if (entry) {
				entry.count += 1
			} else {
				grouped.set(key, {
					count: 1,
					icon: getItemIcon(item) || null,
				})
			}
		}
		return [...grouped.entries()]
			.map(([key, value]) => ({ key, ...value }))
			.sort((a, b) => {
				const aIndex = CATEGORY_ORDER.indexOf(
					a.key as (typeof CATEGORY_ORDER)[number]
				)
				const bIndex = CATEGORY_ORDER.indexOf(
					b.key as (typeof CATEGORY_ORDER)[number]
				)
				if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex
				if (aIndex !== -1) return -1
				if (bIndex !== -1) return 1
				return b.count - a.count || a.key.localeCompare(b.key)
			})
	})()

	const normalizedQuery = q.toLocaleLowerCase()
	const filtered = listing.filter((item) => {
		if (normalizedQuery) {
			return `${itemName(item, locale)} ${item.data}`
				.toLocaleLowerCase()
				.includes(normalizedQuery)
		}
		if (category) return itemCategory(item) === category
		return false
	})

	const isListing = Boolean(normalizedQuery || category)
	const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
	const currentPage = Math.min(page, totalPages)
	const pageItems = filtered.slice(
		(currentPage - 1) * PAGE_SIZE,
		currentPage * PAGE_SIZE
	)

	return (
		<section className="mx-auto flex max-w-380 flex-col gap-6 px-4 pt-32 pb-12 md:px-8 xl:pt-36">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<h1
					className={`${mtsExtended.className} text-3xl font-semibold`}
				>
					{isListing
						? normalizedQuery
							? `${t('items.catalog.searchResults')}: ${q}`
							: categoryLabel(category ?? '')
						: t('items.catalog.title')}
				</h1>
				{isListing && (
					<Link
						className="text-primary flex items-center gap-2 text-sm font-medium hover:underline"
						href="/items"
					>
						<Icon icon="lucide:arrow-left" />
						{t('items.catalog.backToCategories')}
					</Link>
				)}
			</div>

			<p className="text-muted-foreground max-w-2xl text-sm">
				{isListing
					? `${filtered.length} ${t('items.catalog.itemsCount')}`
					: t('items.catalog.categoryHint')}
			</p>

			<form
				action="/items"
				className="relative w-full max-w-sm"
				method="get"
			>
				<Icon
					className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 z-10 -translate-y-1/2"
					icon="lucide:search"
				/>
				<input
					aria-label={t('items.catalog.search')}
					className="border-border bg-card focus-visible:ring-primary w-full rounded-lg border py-3 pr-3 pl-10 text-sm outline-none focus-visible:ring-2"
					defaultValue={q}
					name="q"
					placeholder={t('items.catalog.search')}
					type="search"
				/>
			</form>

			{isListing ? (
				<>
					{pageItems.length === 0 ? (
						<Card.Root className="items-center gap-2 py-16 text-center">
							<Icon
								className="text-muted-foreground text-4xl"
								icon="lucide:search-x"
							/>
							<p className="font-semibold">
								{t('items.catalog.empty')}
							</p>
						</Card.Root>
					) : (
						<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
							{pageItems.map((item) => (
								<ItemCard
									categoryLabel={categoryLabel(
										itemCategory(item)
									)}
									item={item}
									key={item.data}
									locale={locale}
								/>
							))}
						</div>
					)}

					{totalPages > 1 && (
						<nav className="flex flex-wrap items-center justify-center gap-2">
							<Link
								aria-disabled={currentPage <= 1}
								className={`border-border rounded-lg border px-3 py-2 text-sm ${
									currentPage <= 1
										? 'pointer-events-none opacity-50'
										: 'hover:bg-accent'
								}`}
								href={buildHref({
									category,
									q,
									page: currentPage - 1,
								})}
							>
								←
							</Link>
							{Array.from(
								{ length: totalPages },
								(_, index) => index + 1
							)
								.filter(
									(p) =>
										p === 1 ||
										p === totalPages ||
										Math.abs(p - currentPage) <= 2
								)
								.map((p, index, arr) => {
									const prev = arr[index - 1]
									const gap = prev && p - prev > 1
									return (
										<span
											className="flex items-center gap-2"
											key={p}
										>
											{gap && (
												<span className="text-muted-foreground">
													…
												</span>
											)}
											<Link
												className={`rounded-lg border px-3 py-2 text-sm ${
													p === currentPage
														? 'border-primary bg-primary/10 font-semibold'
														: 'border-border hover:bg-accent'
												}`}
												href={buildHref({
													category,
													q,
													page: p,
												})}
											>
												{p}
											</Link>
										</span>
									)
								})}
							<Link
								aria-disabled={currentPage >= totalPages}
								className={`border-border rounded-lg border px-3 py-2 text-sm ${
									currentPage >= totalPages
										? 'pointer-events-none opacity-50'
										: 'hover:bg-accent'
								}`}
								href={buildHref({
									category,
									q,
									page: currentPage + 1,
								})}
							>
								→
							</Link>
						</nav>
					)}
				</>
			) : (
				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
					{categories.map(({ key, count, icon }) => (
						<Link
							className="group border-border/70 bg-card/70 hover:border-primary/60 hover:bg-primary/5 flex items-center gap-4 rounded-xl border p-4 text-left transition-colors"
							href={buildHref({ category: key })}
							key={key}
						>
							<div className="bg-muted/50 flex size-14 shrink-0 items-center justify-center rounded-lg p-1">
								{icon ? (
									<Image
										alt=""
										className="size-12 object-contain transition-transform duration-300 group-hover:scale-105"
										height={48}
										loading="lazy"
										src={`https://cdn.stalhub.dev/db${icon}`}
										width={48}
									/>
								) : (
									<Icon
										className="text-muted-foreground text-xl"
										icon={
											CATEGORY_ICONS[key] ??
											'lucide:package'
										}
									/>
								)}
							</div>
							<div className="min-w-0">
								<p className="truncate text-base font-semibold">
									{categoryLabel(key)}
								</p>
								<p className="text-muted-foreground mt-1 truncate text-sm">
									{count} {t('items.catalog.itemsCount')}
								</p>
							</div>
						</Link>
					))}
				</div>
			)}
		</section>
	)
}
