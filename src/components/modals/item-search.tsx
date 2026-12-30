'use client'

import { Icon } from '@iconify/react'
import { AnimatePresence, motion } from 'motion/react'
import Image from 'next/image'
import NextLink from 'next/link'
import { useTranslations } from 'next-intl'
import {
	type ChangeEvent,
	type ReactNode,
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from 'react'
import { mtsExtended } from '@/app/fonts'
import { Card, Input, Modal, Skeleton } from '@/components/ui'
import type { Article } from '@/entities/article'
import { infoColorMap } from '@/entities/items'
import { useDebounce } from '@/hooks/useDebounce'
import { usePreparedSearch } from '@/hooks/usePreparedSearch'
import type { SitePage } from '@/hooks/useSearchSitePages'
import { formatDate } from '@/lib/date'
import { getLocale } from '@/lib/getLocale'
import { getItemIcon } from '@/lib/itemIcon'
import { cn } from '@/shared/lib/cn'
import type { ItemListing } from '@/types/api.type'

const PAGE_STEP = 15

const EASE_OUT = [0.22, 0.61, 0.36, 1] as const

const cardSpring = {
	type: 'spring',
	stiffness: 420,
	damping: 34,
} as const

const sectionTransition = {
	duration: 0.22,
	ease: EASE_OUT,
} as const

const cardVariants = {
	initial: { opacity: 0, y: 6 },
	animate: { opacity: 1, y: 0 },
	exit: { opacity: 0, y: -4 },
}

const sectionVariants = {
	initial: { opacity: 0, y: 10 },
	animate: { opacity: 1, y: 0 },
	exit: { opacity: 0, y: -10 },
}

const ITEM_SEARCH_EVENT = 'stalhub:open-item-search'

export function openItemSearch() {
	if (typeof window === 'undefined') return
	window.dispatchEvent(new Event(ITEM_SEARCH_EVENT))
}

const ItemCard = ({
	item,
	close,
}: {
	item: ItemListing
	close: () => void
}) => {
	const locale = getLocale()
	const name = item.name?.[locale] ?? item.data ?? '—'
	const icon = getItemIcon(item)
	const iconPath = icon ? `https://cdn.stalhub.dev/db${icon}` : ''
	const color = infoColorMap[item.color] ?? 'inherit'

	return (
		<NextLink
			className="smooth block outline-none"
			href={item.data.replace(/\.json$/, '')}
			onClick={close}
		>
			<Card className="group smooth border-border/60 bg-card/60 hover:border-ring/50 hover:bg-card flex flex-row items-center gap-3 px-3 py-2.5">
				<span
					className="border-border/60 bg-background/40 flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border"
					style={{ color }}
				>
					{iconPath ? (
						<Image
							alt={name}
							className="size-9 object-contain"
							height={36}
							loading="lazy"
							quality={80}
							src={iconPath}
							width={36}
						/>
					) : (
						<Icon className="size-5" icon="lucide:package" />
					)}
				</span>
				<span className="flex min-w-0 flex-1 flex-col gap-0.5">
					<span className="truncate text-[0.75rem]" style={{ color }}>
						{name}
					</span>
					<span className="text-muted-foreground truncate font-mono text-[0.625rem]">
						{item.data}
					</span>
				</span>
			</Card>
		</NextLink>
	)
}

const PageCard = ({ page, close }: { page: SitePage; close: () => void }) => (
	<NextLink
		className="smooth block outline-none"
		href={page.href}
		onClick={close}
	>
		<Card className="group smooth border-border/60 bg-card/60 hover:border-ring/50 hover:bg-card flex flex-row items-center gap-3 px-3 py-2.5">
			<span className="border-border/60 bg-background/40 text-foreground flex size-11 shrink-0 items-center justify-center rounded-xl border">
				<Icon className="size-5" icon={page.icon} />
			</span>
			<span className="flex min-w-0 flex-1 flex-col gap-0.5">
				<span className="truncate text-[0.75rem] text-white">
					{page.title}
				</span>
				{(page.groupTitle || page.description) && (
					<span className="text-muted-foreground truncate font-mono text-[0.625rem]">
						{[page.groupTitle, page.description]
							.filter(Boolean)
							.join(' · ')}
					</span>
				)}
			</span>
		</Card>
	</NextLink>
)

const ArticleCard = ({
	article,
	close,
}: {
	article: Article
	close: () => void
}) => (
	<NextLink
		className="smooth block outline-none"
		href={`/articles/${article.id}`}
		onClick={close}
	>
		<Card className="group smooth border-border/60 bg-card/60 hover:border-ring/50 hover:bg-card flex flex-row items-center gap-3 px-3 py-2.5">
			<span className="border-border/60 bg-background/40 text-foreground flex size-11 shrink-0 items-center justify-center rounded-xl border">
				<Icon className="size-5" icon="lucide:file-text" />
			</span>
			<span className="flex min-w-0 flex-1 flex-col gap-0.5">
				<span className="truncate text-[0.75rem] text-white">
					{article.title}
				</span>
				<span className="text-muted-foreground truncate font-mono text-[0.625rem]">
					{article.author?.username}
					{article.created_at && (
						<>
							{' · '}
							{formatDate(article.created_at, 'date')}
						</>
					)}
				</span>
			</span>
		</Card>
	</NextLink>
)

export default function ItemSearchModal({
	showDefaultTrigger = true,
	trigger,
}: {
	showDefaultTrigger?: boolean
	trigger?: ReactNode | ((open: () => void) => ReactNode)
} = {}) {
	const t = useTranslations()

	const [query, setQuery] = useState('')
	const [open, setOpen] = useState(false)
	const [visibleCount, setVisibleCount] = useState(PAGE_STEP)
	const scrollRef = useRef<HTMLUListElement>(null)

	const debouncedQuery = useDebounce(query, 150)
	const locale = getLocale()
	const { filteredItems, filteredPages, filteredArticles, loading } =
		usePreparedSearch(debouncedQuery, { locale })

	useEffect(() => {
		const openModal = () => setOpen(true)
		const onKeyDown = (event: KeyboardEvent) => {
			const pressedKey = event.key.toLowerCase()
			if (
				(event.metaKey || event.ctrlKey) &&
				!event.altKey &&
				(event.code === 'KeyK' ||
					pressedKey === 'k' ||
					pressedKey === 'к')
			) {
				event.preventDefault()
				setOpen(true)
			}
		}
		window.addEventListener(ITEM_SEARCH_EVENT, openModal)
		window.addEventListener('keydown', onKeyDown)
		return () => {
			window.removeEventListener(ITEM_SEARCH_EVENT, openModal)
			window.removeEventListener('keydown', onKeyDown)
		}
	}, [])

	const onChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
		setQuery(event.target.value)
		setVisibleCount(PAGE_STEP)
	}, [])

	const handleOpenChange = useCallback((nextOpen: boolean) => {
		setOpen(nextOpen)
		if (!nextOpen) {
			setQuery('')
			setVisibleCount(PAGE_STEP)
		}
	}, [])

	const handleClose = useCallback(() => {
		handleOpenChange(false)
	}, [handleOpenChange])

	const onScroll = useCallback(() => {
		const element = scrollRef.current
		if (!element) return
		if (
			element.scrollTop + element.clientHeight >=
				element.scrollHeight - 80 &&
			filteredItems.length > visibleCount
		) {
			setVisibleCount((value) => value + PAGE_STEP)
		}
	}, [filteredItems.length, visibleCount])

	const displayed = useMemo(
		() => filteredItems.slice(0, visibleCount),
		[filteredItems, visibleCount]
	)
	const displayedPages = useMemo(
		() => filteredPages.slice(0, PAGE_STEP),
		[filteredPages]
	)
	const displayedArticles = useMemo(
		() => filteredArticles.slice(0, PAGE_STEP),
		[filteredArticles]
	)

	const isEmpty =
		displayed.length === 0 &&
		displayedPages.length === 0 &&
		displayedArticles.length === 0 &&
		query.trim().length > 0

	const triggerNode =
		typeof trigger === 'function' ? trigger(() => setOpen(true)) : trigger

	return (
		<Modal.Root onOpenChange={handleOpenChange} open={open}>
			{triggerNode ? (
				typeof trigger === 'function' ? (
					triggerNode
				) : (
					<Modal.Trigger asChild variant="ghost">
						{triggerNode}
					</Modal.Trigger>
				)
			) : showDefaultTrigger ? (
				<Modal.Trigger
					aria-label={t('modals.search.title')}
					className="rounded-lg p-2"
					variant="ghost"
				>
					<Icon className="size-4" icon="lucide:search" />
				</Modal.Trigger>
			) : null}

			<Modal.Content align="top" className="max-w-3xl!">
				<Modal.Header>
					<Modal.Title>{t('modals.search.title')}</Modal.Title>
				</Modal.Header>

				<Modal.Body className="grid gap-4">
					<Input
						autoFocus
						icon={<Icon icon="lucide:search" />}
						label={t('modals.search.label')}
						onChange={onChange}
						placeholder=" "
						type="text"
						value={query}
					/>

					<AnimatePresence initial={false} mode="popLayout">
						{loading && (
							<motion.div
								animate={{ opacity: 1 }}
								className="text-muted-foreground flex h-24 items-center justify-center gap-2 font-mono text-[0.6875rem]"
								exit={{ opacity: 0 }}
								initial={{ opacity: 0 }}
								transition={{ duration: 0.15, ease: 'easeOut' }}
							>
								<Skeleton className="size-5" />
								<p>{t('modals.search.loading')}</p>
							</motion.div>
						)}
					</AnimatePresence>

					<AnimatePresence initial={false} mode="popLayout">
						{isEmpty && (
							<motion.p
								animate="animate"
								className="text-muted-foreground py-6 text-center font-mono text-[0.6875rem]"
								exit="exit"
								initial="initial"
								transition={sectionTransition}
								variants={sectionVariants}
							>
								{t('modals.search.not_found')}
							</motion.p>
						)}
					</AnimatePresence>

					<AnimatePresence initial={false} mode="popLayout">
						{displayedPages.length > 0 && (
							<motion.section
								animate="animate"
								className="flex flex-col gap-2"
								exit="exit"
								initial="initial"
								layout
								transition={sectionTransition}
								variants={sectionVariants}
							>
								<h3
									className={cn(
										'text-muted-foreground text-[0.625rem] tracking-widest uppercase',
										mtsExtended.className
									)}
								>
									{t('modals.search.pages')}
									<span className="text-muted-foreground/60 ml-1.5 font-mono text-[0.5625rem] tracking-normal">
										{filteredPages.length}
									</span>
								</h3>
								<ul className="flex max-h-60 flex-col gap-2.5 overflow-y-auto mask-y-from-95% mask-y-to-100% p-0.5">
									<AnimatePresence
										initial={false}
										mode="popLayout"
									>
										{displayedPages.map((page) => (
											<motion.li
												animate="animate"
												exit="exit"
												initial="initial"
												key={page.key}
												layout
												transition={cardSpring}
												variants={cardVariants}
											>
												<PageCard
													close={handleClose}
													page={page}
												/>
											</motion.li>
										))}
									</AnimatePresence>
								</ul>
							</motion.section>
						)}
					</AnimatePresence>

					<AnimatePresence initial={false} mode="popLayout">
						{displayed.length > 0 && (
							<motion.div
								animate="animate"
								className="flex flex-col gap-2"
								exit="exit"
								initial="initial"
								layout
								transition={sectionTransition}
								variants={sectionVariants}
							>
								<h3
									className={cn(
										'text-muted-foreground text-[0.625rem] tracking-widest uppercase',
										mtsExtended.className
									)}
								>
									{t('modals.search.items')}
									<span className="text-muted-foreground/60 ml-1.5 font-mono text-[0.5625rem] tracking-normal">
										{filteredItems.length}
									</span>
								</h3>
								<motion.ul
									className="grid max-h-[55dvh] grid-cols-1 gap-2.5 overflow-y-auto mask-y-from-95% mask-y-to-100% p-0.5 sm:grid-cols-2 lg:grid-cols-3"
									layout
									onScroll={onScroll}
									ref={scrollRef}
									transition={{
										duration: 0.15,
										ease: 'easeOut',
									}}
								>
									<AnimatePresence
										initial={false}
										mode="popLayout"
									>
										{displayed.map((item) => (
											<motion.li
												animate="animate"
												exit="exit"
												initial="initial"
												key={item.key}
												layout
												transition={cardSpring}
												variants={cardVariants}
											>
												<ItemCard
													close={handleClose}
													item={item}
												/>
											</motion.li>
										))}
									</AnimatePresence>
								</motion.ul>
							</motion.div>
						)}
					</AnimatePresence>

					<AnimatePresence initial={false} mode="popLayout">
						{displayedArticles.length > 0 && (
							<motion.section
								animate="animate"
								className="flex flex-col gap-2"
								exit="exit"
								initial="initial"
								layout
								transition={sectionTransition}
								variants={sectionVariants}
							>
								<h3
									className={cn(
										'text-muted-foreground text-[0.625rem] tracking-widest uppercase',
										mtsExtended.className
									)}
								>
									{t('modals.search.articles')}
									<span className="text-muted-foreground/60 ml-1.5 font-mono text-[0.5625rem] tracking-normal">
										{filteredArticles.length}
									</span>
								</h3>
								<ul className="flex max-h-60 flex-col gap-2.5 overflow-y-auto p-0.5">
									<AnimatePresence
										initial={false}
										mode="popLayout"
									>
										{displayedArticles.map((article) => (
											<motion.li
												animate="animate"
												exit="exit"
												initial="initial"
												key={article.key}
												layout
												transition={cardSpring}
												variants={cardVariants}
											>
												<ArticleCard
													article={article}
													close={handleClose}
												/>
											</motion.li>
										))}
									</AnimatePresence>
								</ul>
							</motion.section>
						)}
					</AnimatePresence>
				</Modal.Body>
			</Modal.Content>
		</Modal.Root>
	)
}
