'use client'

import { Icon } from '@iconify/react'
import { useMutation, useSuspenseQuery } from '@tanstack/react-query'
import Image from 'next/image'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Badge } from '@/components/app-ui/badge'
import { Button, buttonVariants } from '@/components/app-ui/button'
import { Card } from '@/components/app-ui/card'
import { PageHeader } from '@/components/app-ui/page-header'
import { CLink, toast } from '@/components/ui'
import { ArtType, artQueries, artService, getArtImages } from '@/entities/art'
import { formatDate } from '@/lib/date'
import { resolveImageUrl } from '@/lib/imageUrl'
import { getQueryClient } from '@/providers/QueryProvider'
import { cn } from '@/shared/lib/cn'

const FILTER_BUTTON_CLASS =
	'smooth flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-[0.6875rem]'

export default function MeArtsView() {
	const queryClient = getQueryClient()
	const t = useTranslations()
	const [filter, setFilter] = useState<ArtType | 'ALL'>('ALL')

	const { data: arts } = useSuspenseQuery(artQueries.mine({ take: 50 }))

	const filteredArts =
		filter === 'ALL'
			? arts?.data
			: arts?.data.filter((a) => a.type === filter)

	const deleteMutation = useMutation({
		mutationFn: (id: string) => artService.delete(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['arts'] })
			toast.success(t('me.arts.toastDeleted'))
		},
		onError: () => {
			toast.error(t('me.arts.toastDeleteError'))
		},
	})

	return (
		<div className="flex min-w-0 flex-col gap-7">
			<PageHeader
				actions={
					<>
						{arts?.total_count != null && (
							<span className="text-muted-foreground font-mono text-[0.625rem]">
								{arts.total_count}
							</span>
						)}
						<Link
							className="smooth bg-primary text-primary-foreground inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[0.75rem] shadow-sm transition-all hover:brightness-110"
							href="/me/arts/new"
						>
							<Icon className="size-4" icon="lucide:plus" />
							<span>{t('me.arts.create')}</span>
						</Link>
					</>
				}
				crumbs={[
					{ label: t('me.nav.home'), href: '/me' },
					{ label: t('me.arts.title') },
				]}
				title={t('me.arts.title')}
			/>

			<div
				aria-label={t('me.arts.title')}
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
					{t('me.arts.all')}
				</button>
				{[ArtType.DEFAULT, ArtType.NSFW].map((type) => (
					<button
						aria-pressed={filter === type}
						className={cn(
							FILTER_BUTTON_CLASS,
							filter === type
								? 'bg-accent text-white shadow-sm'
								: 'text-muted-foreground hover:text-white'
						)}
						key={type}
						onClick={() => setFilter(type)}
						type="button"
					>
						{type}
					</button>
				))}
			</div>

			{!filteredArts || filteredArts.length === 0 ? (
				<Card.Root className="flex flex-col items-center gap-3 py-16">
					<span className="border-border/70 text-muted-foreground flex size-10 items-center justify-center rounded-xl border bg-white/2">
						<Icon className="size-5" icon="lucide:palette" />
					</span>
					<p className="text-muted-foreground font-mono text-[0.625rem]">
						{t('me.arts.noArts')}
					</p>
					<CLink
						className="gap-2"
						href="/me/arts/new"
						variant={'primary'}
					>
						<Icon className="size-4" icon="lucide:plus" />
						<p>{t('me.arts.createFirst')}</p>
					</CLink>
				</Card.Root>
			) : (
				<div className="grid grid-cols-1 gap-3">
					{filteredArts.map((art) => (
						<Card.Root
							className="smooth flex items-center gap-3.5"
							key={art.id}
						>
							{(getArtImages(art)[0] ?? art.image_url) ? (
								<div className="relative h-14 w-14 shrink-0">
									<Image
										alt={art.title}
										className={cn(
											'h-14 w-14 rounded-xl object-cover',
											art.type === ArtType.NSFW &&
												'blur-lg'
										)}
										height={56}
										src={
											resolveImageUrl(
												getArtImages(art)[0] ??
													art.image_url
											) ?? ''
										}
										unoptimized
										width={56}
									/>
									{getArtImages(art).length > 1 && (
										<span className="bg-primary text-primary-foreground absolute -top-1.5 -right-1.5 flex items-center gap-0.5 rounded-lg px-1 py-px font-mono text-[10px]">
											<Icon
												className="size-3"
												icon="lucide:images"
											/>
											{getArtImages(art).length}
										</span>
									)}
								</div>
							) : (
								<div className="border-border/70 text-muted-foreground flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border bg-white/2">
									<Icon
										className="size-5"
										icon="lucide:image-off"
									/>
								</div>
							)}

							<div className="flex min-w-0 flex-1 flex-col gap-1">
								<div className="flex items-center gap-2">
									<span className="truncate text-[0.8125rem] text-white">
										{art.title}
									</span>
									{art.type === ArtType.NSFW && (
										<Badge variant={'nsfw'}>NSFW</Badge>
									)}
								</div>
								<span className="text-muted-foreground font-mono text-[0.625rem]">
									{formatDate(art.created_at, 'date')}
								</span>
								{art.tags.length > 0 && (
									<div className="flex flex-wrap gap-1.5">
										{art.tags.map((tag) => (
											<span
												className="border-border/70 text-muted-foreground rounded-lg border bg-white/2 px-1.5 py-0.5 font-mono text-[0.625rem]"
												key={tag}
											>
												{tag}
											</span>
										))}
									</div>
								)}
							</div>

							<div className="flex shrink-0 items-center gap-1">
								<Link
									className={buttonVariants({
										size: 'sm',
										variant: 'ghost',
									})}
									href={`/arts/${art.id}`}
								>
									<Icon
										className="size-4"
										icon="lucide:external-link"
									/>
								</Link>
								<Link
									className={buttonVariants({
										size: 'sm',
										variant: 'ghost',
									})}
									href={`/me/arts/${art.id}/edit`}
								>
									<Icon
										className="size-4"
										icon="lucide:pencil"
									/>
								</Link>
								<Button
									onClick={() =>
										deleteMutation.mutate(art.id)
									}
									size="sm"
									variant="danger"
								>
									<Icon
										className="size-4"
										icon="lucide:trash-2"
									/>
								</Button>
							</div>
						</Card.Root>
					))}
				</div>
			)}
		</div>
	)
}
