'use client'

import { Icon } from '@iconify/react'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { mtsExtended } from '@/app/fonts'
import { Badge } from '@/components/app-ui/badge'
import { Card } from '@/components/app-ui/card'
import { PageHeader } from '@/components/app-ui/page-header'
import Username from '@/components/domain/user/Username'
import { CLink, Pagination, Skeleton } from '@/components/ui'
import { useAuthStore } from '@/entities/session'
import { tierListQueries } from '@/entities/tier-list'
import { cn } from '@/shared/lib/cn'
import { TierItemKind, TierListKind } from '@/types/tier-list.type'

const WEAPON_CATEGORIES: Array<{ key: string; labelKey: string }> = [
	{ key: 'general', labelKey: 'tierlists.categories.general' },
	{ key: 'assault_rifle', labelKey: 'tierlists.categories.assault_rifle' },
	{ key: 'sniper_rifle', labelKey: 'tierlists.categories.sniper_rifle' },
	{ key: 'shotgun_rifle', labelKey: 'tierlists.categories.shotgun_rifle' },
	{ key: 'submachine_gun', labelKey: 'tierlists.categories.submachine_gun' },
	{ key: 'machine_gun', labelKey: 'tierlists.categories.machine_gun' },
	{ key: 'pistol', labelKey: 'tierlists.categories.pistol' },
]

const FILTER_BUTTON_CLASS =
	'smooth flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-[0.6875rem]'

export default function TierListsView({ mine = false }: { mine?: boolean }) {
	const t = useTranslations()
	const user = useAuthStore((s) => s.user)
	const [page, setPage] = useState(1)
	const [kindFilter, setKindFilter] = useState<string | undefined>()
	const [itemKindFilter, setItemKindFilter] = useState<string | undefined>()
	const [categoryFilter, setCategoryFilter] = useState<string | undefined>()

	const updateFilter = (
		setter: (value: undefined | string) => void,
		value: undefined | string
	) => {
		setter(value)
		setPage(1)
	}

	const { data, isLoading, isError, error } = useQuery(
		mine
			? tierListQueries.listMine({ take: 50, page })
			: tierListQueries.list({
					take: 24,
					page,
					kind: kindFilter,
					item_kind: itemKindFilter,
					category: categoryFilter,
				})
	)

	const isUnauthorized =
		axios.isAxiosError(error) && error.response?.status === 401

	const filterButtonClass = (active: boolean) =>
		cn(
			FILTER_BUTTON_CLASS,
			active
				? 'bg-accent text-white shadow-sm'
				: 'text-muted-foreground hover:text-white'
		)

	return (
		<section
			className={
				mine
					? 'flex min-w-0 flex-col gap-7'
					: 'mx-auto flex max-w-380 flex-col gap-7 px-4 pt-32 pb-12 md:px-8 xl:pt-36'
			}
		>
			{mine ? (
				<PageHeader
					actions={
						<CLink
							className="gap-2"
							href="/me/tierlists/new"
							variant={'outline'}
						>
							<Icon className="size-4" icon="lucide:plus" />
							{t('tierlists.create')}
						</CLink>
					}
					crumbs={[
						{ label: t('me.nav.home'), href: '/me' },
						{ label: t('tierlists.title') },
					]}
					title={t('tierlists.title')}
				/>
			) : (
				<div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
					<h1
						className={`${mtsExtended.className} text-[28px] leading-none`}
					>
						{t('tierlists.title')}
					</h1>
					{(user || mine) && (
						<CLink
							className="gap-2"
							href="/me/tierlists/new"
							variant={'outline'}
						>
							<Icon className="size-4" icon="lucide:plus" />
							{t('tierlists.create')}
						</CLink>
					)}
				</div>
			)}

			<div className="flex flex-wrap items-center gap-3">
				<div
					className="border-border/70 flex w-fit flex-wrap gap-1 rounded-xl border bg-white/2 p-1"
					role="group"
				>
					<button
						aria-pressed={!kindFilter}
						className={filterButtonClass(!kindFilter)}
						onClick={() => updateFilter(setKindFilter, undefined)}
						type="button"
					>
						{t('tierlists.all')}
					</button>
					<button
						aria-pressed={kindFilter === TierListKind.SYSTEM}
						className={filterButtonClass(
							kindFilter === TierListKind.SYSTEM
						)}
						onClick={() =>
							updateFilter(setKindFilter, TierListKind.SYSTEM)
						}
						type="button"
					>
						{t('tierlists.system')}
					</button>
					<button
						aria-pressed={kindFilter === TierListKind.USER}
						className={filterButtonClass(
							kindFilter === TierListKind.USER
						)}
						onClick={() =>
							updateFilter(setKindFilter, TierListKind.USER)
						}
						type="button"
					>
						{t('tierlists.user')}
					</button>
				</div>
				<div
					className="border-border/70 flex w-fit flex-wrap gap-1 rounded-xl border bg-white/2 p-1"
					role="group"
				>
					<button
						aria-pressed={!itemKindFilter}
						className={filterButtonClass(!itemKindFilter)}
						onClick={() =>
							updateFilter(setItemKindFilter, undefined)
						}
						type="button"
					>
						{t('tierlists.allItems')}
					</button>
					<button
						aria-pressed={itemKindFilter === TierItemKind.WEAPON}
						className={filterButtonClass(
							itemKindFilter === TierItemKind.WEAPON
						)}
						onClick={() =>
							updateFilter(setItemKindFilter, TierItemKind.WEAPON)
						}
						type="button"
					>
						{t('tierlists.weapons')}
					</button>
					<button
						aria-pressed={itemKindFilter === TierItemKind.ARMOR}
						className={filterButtonClass(
							itemKindFilter === TierItemKind.ARMOR
						)}
						onClick={() =>
							updateFilter(setItemKindFilter, TierItemKind.ARMOR)
						}
						type="button"
					>
						{t('tierlists.armor')}
					</button>
				</div>
			</div>

			<div
				className="border-border/70 flex w-fit max-w-full flex-wrap gap-1 rounded-xl border bg-white/2 p-1"
				role="group"
			>
				<button
					aria-pressed={!categoryFilter}
					className={filterButtonClass(!categoryFilter)}
					onClick={() => updateFilter(setCategoryFilter, undefined)}
					type="button"
				>
					{t('tierlists.allCategories')}
				</button>
				{WEAPON_CATEGORIES.map((cat) => (
					<button
						aria-pressed={categoryFilter === cat.key}
						className={filterButtonClass(
							categoryFilter === cat.key
						)}
						key={cat.key}
						onClick={() => updateFilter(setCategoryFilter, cat.key)}
						type="button"
					>
						{t(cat.labelKey)}
					</button>
				))}
			</div>

			{isLoading ? (
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{Array.from({ length: 6 }).map((_, i) => (
						<Skeleton className="h-48 rounded-3xl" key={i} />
					))}
				</div>
			) : isError && isUnauthorized ? (
				<Card.Root className="flex flex-col items-center gap-3 py-16">
					<span className="border-border/70 text-muted-foreground flex size-10 items-center justify-center rounded-xl border bg-white/2">
						<Icon className="size-5" icon="lucide:log-in" />
					</span>
					<p className="text-muted-foreground font-mono text-[0.625rem]">
						{t('auth.error')}
					</p>
					<CLink href="/auth" variant="outline">
						{t('auth.login')}
					</CLink>
				</Card.Root>
			) : data?.data.length === 0 || isError ? (
				<Card.Root className="flex flex-col items-center gap-3 py-16">
					<span className="border-border/70 text-muted-foreground flex size-10 items-center justify-center rounded-xl border bg-white/2">
						<Icon className="size-5" icon="lucide:layout-list" />
					</span>
					<p className="text-muted-foreground font-mono text-[0.625rem]">
						{t('tierlists.empty')}
					</p>
				</Card.Root>
			) : (
				<>
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
						{data?.data.map((tierList) => (
							<Card.Link
								className="group flex flex-col gap-3 px-5 py-4"
								href={`/tierlists/${tierList.external_id}`}
								key={tierList.id}
							>
								<div className="flex items-start justify-between gap-3">
									<div className="flex min-w-0 items-center gap-3.5">
										<span className="border-border/70 text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-xl border bg-white/2">
											<Icon
												className="text-base"
												icon={
													tierList.kind ===
													TierListKind.SYSTEM
														? 'lucide:bot'
														: 'lucide:list'
												}
											/>
										</span>
										<div className="flex min-w-0 flex-col gap-1">
											<h2 className="max-w-50 truncate text-[0.8125rem] text-white transition-colors group-hover:text-white/80">
												{tierList.title}
											</h2>
											{tierList.author && (
												<span className="text-muted-foreground flex items-center gap-1 font-mono text-[0.625rem]">
													<Icon
														className="size-3"
														icon="lucide:user"
													/>
													<Username
														user={tierList.author}
													/>
												</span>
											)}
										</div>
									</div>
									{tierList.kind === TierListKind.SYSTEM && (
										<Badge className="bg-primary/10 text-primary shrink-0 gap-2">
											<Icon
												className="size-3"
												icon="lucide:bot"
											/>
											{t('tierlists.auto')}
										</Badge>
									)}
								</div>
								<div className="flex flex-wrap items-center gap-2 text-[0.6875rem]">
									<Badge variant="secondary">
										{tierList.item_kind ===
										TierItemKind.WEAPON
											? t('tierlists.weapons')
											: t('tierlists.armor')}
									</Badge>
									{tierList.category &&
										WEAPON_CATEGORIES.find(
											(c) => c.key === tierList.category
										) && (
											<Badge variant="secondary">
												{t(
													`tierlists.categories.${tierList.category}`
												)}
											</Badge>
										)}
								</div>
								<div className="border-border/70 text-muted-foreground flex items-center justify-between gap-3 border-t pt-3 font-mono text-[0.625rem]">
									<span className="flex items-center gap-1">
										<Icon
											className="size-3.5"
											icon="lucide:list"
										/>
										{tierList.entry_count ??
											tierList.entries?.length ??
											0}
									</span>
									<span className="flex items-center gap-1">
										<Icon
											className="size-3.5"
											icon="lucide:eye"
										/>
										{tierList.views}
									</span>
								</div>
							</Card.Link>
						))}
					</div>

					{data && data.total_count > (mine ? 50 : 24) && (
						<div className="flex justify-center">
							<Pagination
								onPageChange={setPage}
								page={page}
								totalPages={Math.ceil(
									data.total_count / (mine ? 50 : 24)
								)}
							/>
						</div>
					)}
				</>
			)}
		</section>
	)
}
