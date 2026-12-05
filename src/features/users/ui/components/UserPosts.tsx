'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { CLink } from '@/components/ui/Link'
import { MarkdownContent } from '@/features/feed'
import { resolveImageUrl } from '@/lib/imageUrl'
import type { Post } from '@/types/post.type'

export default function UserPosts({ posts }: { posts: Post[] }) {
	const t = useTranslations()

	if (posts.length === 0) return null

	return (
		<section className="flex flex-col gap-3">
			<h2 className="text-xl font-semibold">{t('feed.filters.post')}</h2>
			<div className="grid grid-cols-1 gap-2">
				{posts.map((post) => {
					const image = resolveImageUrl(post.image_urls?.[0]) ?? null
					return (
						<CLink
							className="border-muted bg-card hover:border-primary/30 flex gap-3 rounded-lg border p-3 transition-colors"
							href={`/posts/${post.external_id}`}
							key={post.external_id}
						>
							<div className="min-w-0 flex-1">
								<p className="truncate text-sm font-semibold">
									{post.title?.trim() || t('post.untitled')}
								</p>
								<div className="text-foreground line-clamp-2 text-xs [&_*]:!text-xs">
									<MarkdownContent
										compact
										content={post.content}
									/>
								</div>
								<div className="text-foreground mt-1 flex items-center gap-3 text-xs">
									<span>
										{new Date(
											post.created_at
										).toLocaleDateString()}
									</span>
									<span className="flex items-center gap-1">
										<Icon
											className="size-3.5"
											icon="lucide:star"
										/>
										{post.stars_count}
									</span>
									<span className="flex items-center gap-1">
										<Icon
											className="size-3.5"
											icon="lucide:message-circle"
										/>
										{post.comments_count ?? 0}
									</span>
								</div>
							</div>
							{image && (
								<img
									alt=""
									className="bg-muted size-16 shrink-0 rounded-md object-cover"
									src={image}
								/>
							)}
						</CLink>
					)
				})}
			</div>
		</section>
	)
}
