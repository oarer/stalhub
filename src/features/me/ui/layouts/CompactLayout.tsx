'use client'

import type { MeLayoutProps } from '@/features/me/model/me.types'
import MeBanner from '@/features/me/ui/components/MeBanner'
import MeSidebar from '@/features/me/ui/components/MeSidebar'

export default function CompactLayout({
	children,
	user,
	unreadCount,
	pathname,
	onCardChange,
}: MeLayoutProps) {
	const customization = user.customization

	return (
		<div className="flex min-h-dvh items-start">
			<aside className="border-primary/2 bg-background/80 sticky top-0 hidden max-h-dvh w-84 shrink-0 overflow-hidden border-r-2 px-4 pt-36 pb-6 lg:block">
				<MeSidebar
					onCardChange={onCardChange}
					pathname={pathname}
					showBanner={false}
					unreadCount={unreadCount}
					user={user}
				/>
			</aside>
			<div className="min-w-0 flex-1 pt-12">
				<div className="px-2 pt-24 md:px-4">
					<MeBanner
						bannerColor={customization.banner_color}
						bannerImage={customization.banner_image}
						bannerMode={customization.banner_mode}
						bannerType={customization.banner_type}
						className="mb-6 lg:mb-4"
					/>
					<div className="py-6 lg:py-0">{children}</div>
				</div>
			</div>
		</div>
	)
}
