'use client'

import { Icon } from '@iconify/react'
import { useMutation } from '@tanstack/react-query'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/app-ui/button'
import HoverUserCard from '@/components/domain/user/HoverUserCard'
import Username from '@/components/domain/user/Username'
import { Divider, toast } from '@/components/ui'
import type { BuildApi } from '@/entities/build-api'
import { buildApiService } from '@/entities/build-api'
import type { Item } from '@/entities/items'
import { useAuthStore } from '@/entities/session'
import type { PublicUserBuild } from '@/entities/user'
import { formatArtPrice } from '@/hooks/useBuildPrices'
import { getLocale } from '@/lib/getLocale'
import { getQueryClient } from '@/providers/QueryProvider'
import { cn } from '@/shared/lib/cn'
import { messageToString } from '@/utils/itemUtils'
import { getBuildItemIconUrl, useBuildCardItems } from './useBuildCardItems'

interface BuildCardProps {
	build: BuildApi | PublicUserBuild
	artifacts?: Item[]
	armorItems?: Item[]
	containers?: Item[]
	onDelete?: (id: string) => void
}

export function BuildCard({
	build,
	artifacts,
	armorItems,
	containers,
	onDelete,
}: BuildCardProps) {
	const locale = getLocale()
	const t = useTranslations()
	const router = useRouter()
	const user = useAuthStore((s) => s.user)
	const queryClient = getQueryClient()

	const starMutation = useMutation({
		mutationFn: () =>
			build.is_starred
				? buildApiService.unstar(build.id)
				: buildApiService.star(build.id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['builds'] })
		},
		onError: () => {
			toast.error(t('me.buildCard.toastError'))
		},
	})

	const handleDelete = (e: React.MouseEvent) => {
		e.preventDefault()
		e.stopPropagation()
		onDelete?.(build.id)
	}

	const author = 'author' in build ? build.author : null
	const stars = build.stars_count

	const isOwner =
		user && author !== null && String(user.id) === String(author.id)

	const handleCopyLink = (e: React.MouseEvent) => {
		e.preventDefault()
		e.stopPropagation()
		const url = `${window.location.origin}/calcs/builds/lite?build=${build.id}`
		navigator.clipboard.writeText(url)
		toast.success(t('me.buildCard.toastLinkCopied'))
	}

	const handleStar = (e: React.MouseEvent) => {
		e.preventDefault()
		e.stopPropagation()
		if (!user) {
			toast.error(t('me.buildCard.toastLoginToStar'))
			return
		}
		starMutation.mutate()
	}

	const {
		armorItem,
		containerItem,
		armorColor,
		containerColor,
		artifactEntries,
		hasPreview,
	} = useBuildCardItems({
		build,
		armorItems,
		containers,
		artifacts,
		locale,
	})

	return (
		<div
			className={cn(
				'group relative flex min-w-0 cursor-pointer flex-col gap-3 overflow-hidden rounded-2xl border border-white/6 bg-white/2 p-4 transition-colors hover:bg-white/4',
				isOwner && 'border-primary/40'
			)}
			onClick={() => router.push(`/calcs/builds/lite?build=${build.id}`)}
		>
			<div className="flex min-w-0 items-center justify-between gap-2">
				<Link
					className="hover:text-primary min-w-0 flex-1 truncate text-[0.8125rem] font-semibold text-white transition-colors"
					href={`/calcs/builds/lite?build=${build.id}`}
				>
					{build.title}
				</Link>
				<div className="flex shrink-0 items-center gap-1">
					<Button
						className="p-2"
						onClick={handleCopyLink}
						variant={'ghost'}
					>
						<Icon
							className="text-foreground size-3.5"
							icon="lucide:link"
						/>
					</Button>
					{user && (
						<Button
							className="p-2"
							onClick={handleStar}
							variant={'ghost'}
						>
							<Icon
								className={cn(
									'text-xl',
									build.is_starred && 'text-warning'
								)}
								icon="lucide:star"
							/>
						</Button>
					)}
					{isOwner && onDelete && (
						<Button
							className="p-2 ring-0"
							onClick={handleDelete}
							variant={'danger'}
						>
							<Icon
								className="text-destructive size-3.5"
								icon="lucide:trash-2"
							/>
						</Button>
					)}
				</div>
			</div>

			{hasPreview && (
				<div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-4">
					<div className="flex w-full min-w-0 flex-col items-center gap-4 overflow-hidden">
						<div className="flex items-center gap-2">
							{armorItem ? (
								<Image
									alt={messageToString(
										armorItem.name,
										locale
									)}
									className="shrink-0"
									height={120}
									src={getBuildItemIconUrl(armorItem)}
									width={120}
								/>
							) : (
								<Icon
									className="text-foreground text-lg"
									icon="lucide:shield"
								/>
							)}
						</div>

						<div className="flex w-full min-w-0 items-center justify-center">
							{armorItem ? (
								<span
									className="max-w-full truncate text-center"
									style={{ color: armorColor }}
									title={messageToString(
										armorItem.name,
										locale
									)}
								>
									{messageToString(armorItem.name, locale)}
								</span>
							) : (
								<span className="text-muted-foreground">
									{t('me.buildCard.noArmor')}
								</span>
							)}
						</div>
					</div>
					<Divider orientation={'vertical'} />
					<div className="flex min-w-0 flex-col gap-1 overflow-hidden">
						<div className="flex min-w-0 items-center">
							{containerItem ? (
								<span
									className="min-w-0 flex-1 truncate text-sm"
									style={{ color: containerColor }}
									title={messageToString(
										containerItem.name,
										locale
									)}
								>
									{messageToString(
										containerItem.name,
										locale
									)}
								</span>
							) : (
								<span className="text-muted-foreground text-sm">
									{t('me.buildCard.noContainer')}
								</span>
							)}
						</div>
						{artifactEntries.length > 0 ? (
							artifactEntries.map((entry, i) => (
								<div
									className="flex min-w-0 items-center gap-1"
									key={entry.name + i}
								>
									<p
										className="min-w-0 flex-1 truncate text-sm transition-colors"
										style={{ color: entry.color }}
										title={entry.name}
									>
										{entry.name}
									</p>
									{entry.potential !== 0 && (
										<span
											className={`shrink-0 font-mono text-sm whitespace-nowrap transition-colors`}
											style={{ color: entry.color }}
										>
											+{entry.potential}
										</span>
									)}
									<span
										className={`shrink-0 font-mono text-sm whitespace-nowrap transition-colors`}
										style={{ color: entry.color }}
									>
										{entry.percent}%
									</span>
								</div>
							))
						) : (
							<span className="text-muted-foreground text-center">
								{t('me.buildCard.noArtifacts')}
							</span>
						)}
					</div>
				</div>
			)}

			<div className="text-foreground flex items-center gap-2 text-xs">
				{stars > 0 && (
					<div className="flex items-center gap-1">
						<Icon icon="lucide:star" />
						<span className="text-sm">{stars}</span>
					</div>
				)}
				{build.price !== 0 && (
					<div className="flex items-center gap-1">
						<Icon className="text-lg" icon="lucide:coins" />
						<p>{formatArtPrice(build.price || 0)}₽</p>
					</div>
				)}
				{author && (
					<span onClick={(e) => e.stopPropagation()}>
						<HoverUserCard id={author.id}>
							<Username
								className={`text-primary`}
								user={author}
							/>
						</HoverUserCard>
					</span>
				)}
			</div>

			{build.tags.length > 0 && (
				<div className="flex flex-wrap gap-1">
					{build.tags.slice(0, 3).map((tag) => (
						<span
							className="text-muted-foreground rounded-md border border-white/6 bg-white/4 px-1.5 py-0.5 font-mono text-[0.625rem]"
							key={tag}
						>
							{t(`builds.tags.${tag}`)}
						</span>
					))}
				</div>
			)}
		</div>
	)
}
