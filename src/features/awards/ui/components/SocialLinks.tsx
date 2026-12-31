'use client'

import { Icon } from '@iconify/react'
import { cn } from '@/shared/lib/cn'
import type { AwardSocialLink } from '@/types/awards.type'

const PLATFORM_ICONS: { match: RegExp; icon: string }[] = [
	{ match: /(^|\.)t\.me$|(^|\.)telegram\./i, icon: 'simple-icons:telegram' },
	{ match: /(^|\.)twitch\.tv$/i, icon: 'simple-icons:twitch' },
	{
		match: /(^|\.)youtube\.com$|(^|\.)youtu\.be$/i,
		icon: 'simple-icons:youtube',
	},
	{ match: /(^|\.)tiktok\.com$/i, icon: 'simple-icons:tiktok' },
	{ match: /(^|\.)discord\.(com|gg)$/i, icon: 'simple-icons:discord' },
	{ match: /(^|\.)vk\.com$|(^|\.)vk\.ru$/i, icon: 'simple-icons:vk' },
	{ match: /(^|\.)x\.com$|(^|\.)twitter\.com$/i, icon: 'simple-icons:x' },
	{ match: /(^|\.)instagram\.com$/i, icon: 'simple-icons:instagram' },
	{ match: /(^|\.)steamcommunity\.com$/i, icon: 'simple-icons:steam' },
]

function iconFor(url: string) {
	try {
		const host = new URL(url).hostname
		return (
			PLATFORM_ICONS.find((entry) => entry.match.test(host))?.icon ??
			'lucide:link'
		)
	} catch {
		return 'lucide:link'
	}
}

export function SocialLinks({
	links,
	className,
	size = 'sm',
}: {
	links?: AwardSocialLink[] | null
	className?: string
	size?: 'sm' | 'md'
}) {
	if (!links || links.length === 0) return null

	return (
		<div
			className={cn(
				'flex flex-wrap items-center justify-center gap-1.5',
				className
			)}
		>
			{links.map((link) => (
				<a
					aria-label={link.label || link.url}
					className={cn(
						'border-primary/60 bg-background/40 text-muted-foreground hover:border-primary/50 hover:text-primary inline-flex items-center justify-center rounded-lg border transition-colors',
						size === 'sm' ? 'size-9' : 'size-10'
					)}
					href={link.url}
					key={`${link.label}-${link.url}`}
					rel="noopener noreferrer nofollow"
					target="_blank"
					title={link.label || link.url}
				>
					<Icon
						className={size === 'sm' ? 'text-lg' : 'text-xl'}
						icon={iconFor(link.url)}
					/>
				</a>
			))}
		</div>
	)
}
