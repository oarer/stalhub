'use client'

import { Icon } from '@iconify/react'
import { useSuspenseQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { mtsExtended } from '@/app/fonts'
import { Pagination } from '@/components/ui/Pagination'
import Username from '@/components/ui/user/Username'
import { ArticleType, articleQueries } from '@/entities/article'
import { formatDate } from '@/lib/date'

export default function ArticlesView() {
	const t = useTranslations()
	const [page, setPage] = useState(1)
	const take = 20

	const { data } = useSuspenseQuery(articleQueries.publicList({ take, page }))

	const articles = data?.data ?? []
	const totalPages = data ? Math.ceil(data.total_count / take) : 1

	return (
		<section className="mx-auto flex max-w-380 flex-col gap-8 px-4 pt-32 pb-12 md:px-8 xl:pt-36">
			<h1
				className={`${mtsExtended.className} text-[28px] leading-none font-semibold`}
			>
				{t('articles.title')}
			</h1>
			<p className="text-muted-foreground text-sm font-medium">
				{t('articles.publishedCount', {
					count: data?.total_count ?? 0,
				})}
			</p>

			{articles.length === 0 ? (
				<div className="flex flex-col items-center gap-3 py-16">
					<Icon
						className="text-foreground size-10"
						icon="lucide:file-text"
					/>
					<p className="text-foreground text-sm font-medium">
						{t('articles.empty')}
					</p>
				</div>
			) : (
				<div className="grid grid-cols-1 gap-3 md:grid-cols-2">
					{articles.map((article) => {
						const tags = Array.isArray(article.tags)
							? article.tags
							: []
						return (
							<Link
								className="group border-primary/50 bg-card hover:bg-accent/70 flex flex-col gap-3 rounded-lg border-2 p-4 transition-colors"
								href={
									article.type === ArticleType.STALHUB
										? `/blog/${article.id}`
										: `/articles/${article.id}`
								}
								key={article.id}
							>
								<h2 className="group-hover:text-primary text-lg font-medium transition-colors">
									{article.title}
								</h2>

								<div className="text-foreground flex items-center gap-3 text-xs font-medium">
									<div className="flex items-center gap-1">
										<Icon icon="lucide:user" />
										<Username user={article.author} />
									</div>
									<div className="flex items-center gap-1">
										<Icon icon="lucide:calendar" />
										{formatDate(article.created_at, 'date')}
									</div>
									{article.stars_count > 0 && (
										<div className="flex items-center gap-1">
											<Icon icon="lucide:star" />
											{article.stars_count}
										</div>
									)}
								</div>

								{tags.length > 0 && (
									<div className="flex flex-wrap gap-1">
										{tags.slice(0, 5).map((tag) => (
											<span
												className="bg-border-secondary text-foreground rounded-md px-1.5 py-0.5 text-xs font-medium"
												key={tag}
											>
												{tag}
											</span>
										))}
										{tags.length > 5 && (
											<span className="text-foreground text-xs">
												+{tags.length - 5}
											</span>
										)}
									</div>
								)}
							</Link>
						)
					})}
				</div>
			)}

			<Pagination
				labelClassName="font-mono text-foreground text-sm"
				onPageChange={setPage}
				page={page}
				totalPages={totalPages}
			/>
		</section>
	)
}
