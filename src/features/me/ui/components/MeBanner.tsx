import Image from 'next/image'
import type { BannerMode, BannerType } from '@/entities/user'
import { cn } from '@/shared/lib/cn'

interface MeBannerProps {
	bannerMode: BannerMode
	bannerType: BannerType
	bannerColor?: string
	bannerImage?: string | null
	className?: string
	embedded?: boolean
}

export default function MeBanner({
	bannerMode,
	bannerType,
	bannerColor,
	bannerImage,
	className,
	embedded = false,
}: MeBannerProps) {
	if (bannerMode === 'NONE') return null

	const isBackground = bannerType === 'BACKGROUND'

	return (
		<div
			className={cn(
				isBackground
					? 'fixed inset-0 -z-1'
					: embedded
						? 'w-full overflow-hidden'
						: 'border-border/70 relative h-32 w-full overflow-hidden rounded-3xl border',
				className
			)}
		>
			{bannerMode === 'COLOR' ? (
				<div
					className="absolute inset-0"
					style={{ backgroundColor: bannerColor || '#000000' }}
				/>
			) : bannerImage ? (
				<>
					<Image
						alt="banner"
						className="object-cover"
						fill
						priority
						src={`${process.env.NEXT_PUBLIC_CDN_URL}${bannerImage}`}
						unoptimized
					/>
					<div className="absolute inset-0 bg-black/40" />
				</>
			) : null}
		</div>
	)
}
