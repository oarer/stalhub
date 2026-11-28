'use client'

import { Icon } from '@iconify/react'
import { motion } from 'motion/react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { mtsExtended } from '@/app/fonts'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import { resolveImageUrl } from '@/lib/imageUrl'
import type { AwardCategory } from '@/types/awards.type'

interface CategoryCardProps {
	active: boolean
	category: AwardCategory
	className?: string
	onCardClick: () => void
	onVote: () => void
	variant?: 'featured' | 'compact'
}

const kindIcon: Record<AwardCategory['kind'], string> = {
	nominees: 'lucide:sparkles',
	updates: 'lucide:package-open',
	clan: 'lucide:users',
	player: 'lucide:medal',
	weapon: 'lucide:crosshair',
}

export function CategoryCard({
	active,
	category,
	className,
	onCardClick,
	onVote,
	variant = 'featured',
}: CategoryCardProps) {
	const t = useTranslations('awards')
	const compact = variant === 'compact'
	const image = resolveImageUrl(
		category.image_url ?? category.nominees[0]?.avatar_url
	)

	return (
		<motion.article
			animate={{ opacity: 1 }}
			className={cn(
				'group flex cursor-pointer flex-col gap-2',
				className
			)}
			initial={{ opacity: 0 }}
			onClick={onCardClick}
			transition={{ duration: 0.35 }}
		>
			<div
				className={cn(
					'relative overflow-hidden rounded-2xl transition-transform duration-300 group-hover:scale-[1.02]',
					compact ? 'aspect-4/3' : 'aspect-square'
				)}
			>
				{image ? (
					<Image
						alt={category.title}
						className="object-contain"
						fill
						sizes={
							compact
								? '(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 16vw'
								: '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw'
						}
						src={image}
					/>
				) : (
					<div className="from-primary/25 via-card to-primary/10 flex h-full items-center justify-center bg-linear-to-br">
						<Icon
							className={cn(
								'text-primary/70',
								compact ? 'text-3xl' : 'text-4xl'
							)}
							icon={kindIcon[category.kind]}
						/>
					</div>
				)}
			</div>

			<h3
				className={cn(
					mtsExtended.className,
					'line-clamp-2 text-center font-semibold tracking-tight',
					compact ? 'text-xs sm:text-lg' : 'text-sm sm:text-xl'
				)}
			>
				{category.title}
			</h3>

			<Button
				aria-pressed={active}
				className={cn(
					mtsExtended.className,
					'w-full gap-2 self-center px-8 py-1 text-xs font-medium tracking-widest sm:text-lg'
				)}
				onClick={(event) => {
					event.stopPropagation()
					onVote()
				}}
				size="sm"
				variant={active ? 'primary' : 'secondary'}
			>
				{active ? (
					<>
						<Icon className="text-lg" icon="lucide:check" />
						{t('selected')}
					</>
				) : (
					t('select')
				)}
			</Button>
		</motion.article>
	)
}
