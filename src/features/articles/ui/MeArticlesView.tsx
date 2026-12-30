'use client'

import { Icon } from '@iconify/react'
import { useMutation, useSuspenseQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Button } from '@/components/app-ui/button'
import { Card } from '@/components/app-ui/card'
import { PageHeader } from '@/components/app-ui/page-header'
import { toast } from '@/components/ui'
import {
	ArticleStatus,
	articleQueries,
	articleService,
} from '@/entities/article'
import { getQueryClient } from '@/providers/QueryProvider'
import { cn } from '@/shared/lib/cn'
import { ArticleCard } from './ArticleCard'

const STATUSES: ArticleStatus[] = [
	ArticleStatus.PENDING,
	ArticleStatus.REVIEW,
	ArticleStatus.DENIED,
	ArticleStatus.BANNED,
	ArticleStatus.APPROVED,
]

const FILTER_BUTTON_CLASS =
	'smooth flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-[0.6875rem]'

export default function MeArticlesView() {
	const queryClient = getQueryClient()
	const t = useTranslations()
	const [filter, setFilter] = useState<ArticleStatus | 'ALL'>('ALL')

	const { data: articles } = useSuspenseQuery(
		articleQueries.mine({ take: 50 })
	)

	const filteredArticles =
		filter === 'ALL'
			? articles?.data
			: articles?.data.filter((a) => a.status === filter)

	const deleteMutation = useMutation({
		mutationFn: (id: string) => articleService.delete(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['articles'] })
			toast.success(t('me.articles.toastDeleted'))
		},
		onError: () => {
			toast.error(t('me.articles.toastDeleteError'))
		},
	})

	return (
		<div className="flex min-w-0 flex-col gap-7">
			<PageHeader
				actions={
					<Link
						className="smooth bg-primary text-primary-foreground inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[0.75rem] shadow-sm transition-all hover:brightness-110"
						href="/me/articles/new"
					>
						<Icon className="size-4" icon="lucide:plus" />
						<span>{t('me.articles.create')}</span>
					</Link>
				}
				crumbs={[
					{ label: t('me.nav.home'), href: '/me' },
					{ label: t('me.articles.title') },
				]}
				title={t('me.articles.title')}
			/>

			<div
				aria-label={t('me.articles.title')}
				className="border-border/70 flex w-fit flex-wrap gap-1 rounded-xl border bg-white/2 p-1"
				role="group"
			>
				<button
					aria-pressed={filter === 'ALL'}
					className={cn(
						FILTER_BUTTON_CLASS,
						filter === 'ALL'
							? 'bg-accent text-white shadow-sm'
							: 'text-muted-foreground hover:text-white'
					)}
					onClick={() => setFilter('ALL')}
					type="button"
				>
					{t('me.articles.all')}
				</button>
				{STATUSES.map((status) => (
					<button
						aria-pressed={filter === status}
						className={cn(
							FILTER_BUTTON_CLASS,
							filter === status
								? 'bg-accent text-white shadow-sm'
								: 'text-muted-foreground hover:text-white'
						)}
						key={status}
						onClick={() => setFilter(status)}
						type="button"
					>
						{t(`articles.status.${status}`)}
					</button>
				))}
			</div>

			{!filteredArticles || filteredArticles.length === 0 ? (
				<Card.Root className="flex flex-col items-center gap-3 py-16">
					<span className="border-border/70 text-muted-foreground flex size-10 items-center justify-center rounded-xl border bg-white/2">
						<Icon className="size-5" icon="lucide:file-text" />
					</span>
					<p className="text-muted-foreground font-mono text-[0.625rem]">
						{t('me.articles.noArticles')}
					</p>
					<Link
						className="smooth bg-primary text-primary-foreground inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[0.75rem] shadow-sm transition-all hover:brightness-110"
						href="/me/articles/new"
					>
						<Icon className="size-4" icon="lucide:plus" />
						<span>{t('me.articles.createFirst')}</span>
					</Link>
				</Card.Root>
			) : (
				<div className="grid grid-cols-1 gap-3">
					{filteredArticles.map((article) => (
						<div className="group relative" key={article.id}>
							<ArticleCard article={article} />
							<Button
								className="absolute top-3 right-3 z-10 flex p-1.5 ring-transparent"
								onClick={(e) => {
									e.preventDefault()
									deleteMutation.mutate(article.id)
								}}
								variant={'danger'}
							>
								<Icon
									className="size-4"
									icon="lucide:trash-2"
								/>
							</Button>
						</div>
					))}
				</div>
			)}
		</div>
	)
}
