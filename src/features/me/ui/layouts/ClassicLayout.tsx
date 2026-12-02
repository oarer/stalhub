'use client'

import type { MeLayoutProps } from '@/features/me/model/me.types'
import MeBanner from '@/features/me/ui/components/MeBanner'
import MeSidebar from '@/features/me/ui/components/MeSidebar'

export default function ClassicLayout({
	children,
	user,
	unreadCount,
	pathname,
	onCardChange,
}: MeLayoutProps) {
	const customization = user.customization

	return (
		<section className="mx-auto grid max-w-345 grid-cols-1 gap-8 px-2 pt-28 pb-0 md:px-4 lg:grid-cols-[22%_75%] lg:px-0 lg:pb-12 xl:pt-36">
			<MeSidebar
				onCardChange={onCardChange}
				pathname={pathname}
				showBanner
				unreadCount={unreadCount}
				user={user}
			/>
			<div className="block pt-8 lg:hidden">
				<MeBanner
					bannerColor={customization.banner_color}
					bannerImage={customization.banner_image}
					bannerMode={customization.banner_mode}
					bannerType={customization.banner_type}
				/>
			</div>
			<div className="pb-4 lg:px-0 lg:py-4">{children}</div>
		</section>
	)
}
