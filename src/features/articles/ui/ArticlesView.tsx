'use client'

import { Icon } from '@iconify/react'
import { useSuspenseQuery } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { mtsExtended } from '@/app/fonts'
import { Card } from '@/components/app-ui/card'
import Username from '@/components/domain/user/Username'
import { Pagination } from '@/components/ui'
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
			<h1 className={`${mtsExtended.className} text-[28px] leading-none`}>
				{t('articles.title')}
			</h1>
			<p className="text-muted-foreground text-sm">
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
					<p className="text-foreground text-sm">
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
							<Card.Link
								className="group flex flex-col gap-3 px-5 py-4"
								href={
									article.type === ArticleType.STALHUB
										? `/blog/${article.id}`
										: `/articles/${article.id}`
								}
								key={article.id}
							>
								<h2 className="text-[0.8125rem] text-white transition-colors group-hover:text-white/80">
									{article.title}
								</h2>

								<div className="text-muted-foreground flex flex-wrap items-center gap-3 font-mono text-[0.625rem]">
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
												className="border-border/70 text-muted-foreground rounded-lg border bg-white/2 px-1.5 py-0.5 font-mono text-[0.625rem]"
												key={tag}
											>
												{tag}
											</span>
										))}
										{tags.length > 5 && (
											<span className="text-muted-foreground font-mono text-[0.625rem]">
												+{tags.length - 5}
											</span>
										)}
									</div>
								)}
							</Card.Link>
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
