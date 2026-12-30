'use client'

import { Icon } from '@iconify/react'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { Badge } from '@/components/app-ui/badge'
import Username from '@/components/domain/user/Username'
import {
	type Article,
	MAX_VISIBLE_TAGS,
	STATUS_VARIANT,
} from '@/entities/article'
import type { PublicUserArticle } from '@/entities/user'
import { formatDate } from '@/lib/date'

interface ArticleCardProps {
	article: Article | PublicUserArticle
}

export function ArticleCard({ article }: ArticleCardProps) {
	const t = useTranslations()
	const isOwn = 'status' in article
	const tags = Array.isArray(article.tags)
		? article.tags
		: article.tags
				.split(',')
				.map((t) => t.trim())
				.filter(Boolean)
	const author = 'author' in article ? article.author : null
	const date =
		'updated_at' in article ? article.updated_at : article.created_at

	return (
		<Link
			className="group/card smooth border-border/70 bg-card hover:border-border flex flex-col gap-2.5 rounded-3xl border px-5 py-4 transition-colors"
			href={
				isOwn
					? `/me/articles/${article.id}/edit`
					: `/articles/${article.id}`
			}
		>
			<div className="flex items-center gap-2">
				<h3 className="truncate text-[0.8125rem] text-white">
					{article.title}
				</h3>
				{isOwn && (
					<Badge variant={STATUS_VARIANT[article.status]}>
						{t(`articles.status.${article.status}`)}
					</Badge>
				)}
			</div>

			<div className="text-muted-foreground flex items-center gap-2 font-mono text-[0.625rem]">
				{article.stars_count > 0 && (
					<div className="flex items-center gap-1">
						<Icon className="size-3.5" icon="lucide:star" />
						{article.stars_count}
					</div>
				)}
				<p>
					{author && (
						<>
							<Username user={author} /> ·{' '}
						</>
					)}
					{date && <span>{formatDate(date, 'date')}</span>}
				</p>
			</div>

			{tags.length > 0 && (
				<div className="flex flex-wrap gap-1.5">
					{tags.slice(0, MAX_VISIBLE_TAGS).map((tag) => (
						<span
							className="border-border/70 text-muted-foreground rounded-lg border bg-white/2 px-1.5 py-0.5 font-mono text-[0.625rem]"
							key={tag}
						>
							{tag}
						</span>
					))}
					{tags.length > MAX_VISIBLE_TAGS && (
						<span className="text-muted-foreground font-mono text-[0.625rem]">
							+{tags.length - MAX_VISIBLE_TAGS}
						</span>
					)}
				</div>
			)}
		</Link>
	)
}
