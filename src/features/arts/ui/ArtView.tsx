'use client'

import { Icon } from '@iconify/react'
import { useMutation, useSuspenseQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { mtsExtended } from '@/app/fonts'
import { Badge } from '@/components/app-ui/badge'
import { Button } from '@/components/app-ui/button'
import HoverUserCard from '@/components/domain/user/HoverUserCard'
import Username from '@/components/domain/user/Username'
import { CopyButton, Divider, SocialLinks } from '@/components/ui'
import { Gallery } from '@/components/wiki/gallery'
import { ArtType, artQueries, artService, getArtImages } from '@/entities/art'
import { useAuthStore } from '@/entities/session'
import { formatDate } from '@/lib/date'
import { resolveImageUrl } from '@/lib/imageUrl'
import { getQueryClient } from '@/providers/QueryProvider'
import { cn } from '@/shared/lib/cn'
import ArtComments from './ArtComments'
import ArtistOrderLink from './ArtistOrderLink'

interface ArtViewProps {
	artId: string
}

export default function ArtView({ artId }: ArtViewProps) {
	const t = useTranslations()
	const { data: art } = useSuspenseQuery(artQueries.get(artId))
	const queryClient = getQueryClient()
	const user = useAuthStore((s) => s.user)
	const [revealed, setRevealed] = useState(false)
	const [downloading, setDownloading] = useState(false)
	const [activeIndex, setActiveIndex] = useState(0)
	const [pageUrl] = useState(() =>
		typeof window === 'undefined' ? '' : window.location.href
	)

	const artImages = getArtImages(art)

	const downloadArt = async () => {
		const url = resolveImageUrl(artImages[activeIndex] ?? art.image_url)
		if (!url || downloading) return

		setDownloading(true)
		try {
			const res = await fetch(url)
			if (!res.ok) return
			const blob = await res.blob()
			const extension =
				blob.type.split('/')[1]?.replace('+xml', '') ?? 'png'
			const objectUrl = URL.createObjectURL(blob)
			const link = document.createElement('a')
			link.href = objectUrl
			link.download = `${art.title}.${extension}`
			document.body.appendChild(link)
			link.click()
			link.remove()
			URL.revokeObjectURL(objectUrl)
		} finally {
			setDownloading(false)
		}
	}

	const starMutation = useMutation({
		mutationFn: () => artService.star(artId),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['art', artId] })
		},
	})

	const unstarMutation = useMutation({
		mutationFn: () => artService.unstar(artId),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['art', artId] })
		},
	})

	return (
		<section className="mx-auto flex max-w-380 flex-col gap-8 px-4 pt-32 pb-12 md:px-8 xl:pt-36">
			<div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
				<div className="smooth border-border/70 bg-card min-w-0 overflow-hidden rounded-3xl border">
					{artImages.length > 0 ? (
						<Gallery
							alt={art.title || 'art'}
							blur={art.type === ArtType.NSFW && !revealed}
							className="my-0 border-0"
							images={artImages.map((src) => ({
								src,
								alt: art.title || '',
							}))}
							onIndexChange={setActiveIndex}
							onUnblur={() => setRevealed(true)}
							resolveUrl={(src) => resolveImageUrl(src)}
						/>
					) : (
						<div className="flex aspect-square items-center justify-center">
							<Icon
								className="text-foreground size-12"
								icon="lucide:image-off"
							/>
						</div>
					)}
				</div>

				<aside className="flex min-w-0 flex-col gap-4">
					<div className="flex items-center justify-between gap-2">
						<div className="flex flex-col gap-0">
							{art.title && (
								<h1
									className={`${mtsExtended.className} text-primary min-w-0 text-2xl`}
								>
									{art.title}
								</h1>
							)}
							{art.description && (
								<h2 className={`min-w-0 font-mono text-sm`}>
									{art.description}
								</h2>
							)}
						</div>
						{art.type === ArtType.NSFW && (
							<Badge variant={'nsfw'}>NSFW</Badge>
						)}
					</div>

					<div className="flex gap-2">
						<CopyButton
							className="p-5"
							text={pageUrl}
							variant={'secondary'}
						/>
						<Button
							className="flex gap-2 rounded-lg p-2.5"
							onClick={downloadArt}
							variant="secondary"
						>
							<Icon
								className="text-xl"
								icon={
									downloading
										? 'lucide:loader-2'
										: 'lucide:image-down'
								}
							/>
						</Button>
						{user && (
							<Button
								className="flex gap-2 rounded-lg p-2.5"
								onClick={() =>
									art.is_starred
										? unstarMutation.mutate()
										: starMutation.mutate()
								}
								variant="secondary"
							>
								<Icon
									className={cn(
										'text-xl',
										art.is_starred && 'text-yellow-400'
									)}
									icon="lucide:star"
								/>
							</Button>
						)}
					</div>

					{art.author.id !== null && art.author.username && (
						<ArtistOrderLink username={art.author.username} />
					)}
					<div className="smooth border-border/70 bg-card flex flex-col gap-2 rounded-3xl border px-5 py-4">
						<div className="flex items-center justify-between">
							<span className="text-foreground text-sm">
								{t('arts.author')}
							</span>
							{art.author.id !== null ? (
								<HoverUserCard id={art.author.id}>
									<Username
										className={`cursor-pointer font-mono text-sm`}
										user={art.author}
									/>
								</HoverUserCard>
							) : (
								<Username
									className={`font-mono text-sm`}
									user={art.author}
								/>
							)}
						</div>

						<Divider />

						<div className="grid grid-cols-3 gap-4">
							<div>
								<p className="text-foreground text-xs">
									{t('arts.stars')}
								</p>
								<p
									className={`text-foreground font-mono text-sm`}
								>
									{art.stars_count}
								</p>
							</div>

							<div>
								<p className="text-foreground text-xs">
									{t('arts.views')}
								</p>
								<p
									className={`text-foreground font-mono text-sm`}
								>
									{art.views}
								</p>
							</div>

							<div>
								<p className="text-foreground text-xs">
									{t('arts.comments.aside')}
								</p>
								<p
									className={`text-foreground font-mono text-sm`}
								>
									{art.comments_count ?? 0}
								</p>
							</div>

							<div className="col-span-2">
								<p className="text-foreground text-xs">
									{t('arts.publishedAt')}
								</p>
								<p
									className={`text-foreground font-mono text-sm`}
								>
									{formatDate(art.created_at)}
								</p>
							</div>
						</div>

						<SocialLinks
							links={art.author.social_links}
							withDivider
						/>
					</div>

					{art.tags.length > 0 && (
						<div className="flex flex-wrap gap-1.5">
							{art.tags.map((tag) => (
								<Link
									className="bg-border-secondary text-foreground hover:text-primary rounded-md px-2 py-0.5 text-xs transition-colors"
									href={`/arts?search=${encodeURIComponent(tag)}`}
									key={tag}
								>
									{tag}
								</Link>
							))}
						</div>
					)}

					<Button
						className="gap-2"
						onClick={() =>
							document
								.getElementById('art-comments')
								?.scrollIntoView({ behavior: 'smooth' })
						}
						variant="secondary"
					>
						<Icon icon="lucide:message-square" />
						<span>{t('arts.readComments')}</span>
					</Button>
				</aside>
			</div>

			<div
				className="border-border/70 flex scroll-mt-28 flex-col gap-4 border-t pt-6"
				id="art-comments"
			>
				<ArtComments artId={artId} />
			</div>
		</section>
	)
}
