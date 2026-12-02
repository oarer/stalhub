'use client'

import { useQuery } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { Divider } from '@/components/ui/Divider'
import { commissionQueries } from '@/entities/commission'
import { useAuthStore } from '@/entities/session'
import type { MeLayoutProps } from '@/features/me/model/me.types'
import { getNavTabs } from '@/features/me/model/me.types'
import CompactHeader from '@/features/me/ui/components/CompactHeader'
import LinkTabs from '@/features/me/ui/components/LinkTabs'

export default function ModernLayout({
	children,
	user,
	unreadCount,
}: MeLayoutProps) {
	const t = useTranslations()
	const id = useAuthStore((s) => s.user?.id)
	const { data: capabilities } = useQuery(commissionQueries.capabilities(id))
	const customization = user.customization

	return (
		<div className="mx-auto max-w-285 px-2 pt-28 pb-0 md:px-4 lg:px-0 lg:pb-12 xl:pt-36">
			<div className="flex flex-col gap-4">
				<div className="hidden flex-col gap-4 lg:flex">
					<CompactHeader
						bannerColor={customization.banner_color}
						bannerImage={customization.banner_image}
						bannerMode={customization.banner_mode}
						bannerType={customization.banner_type}
						user={user}
					/>
					<LinkTabs
						tabs={getNavTabs(
							unreadCount,
							t,
							user.roles,
							capabilities
						)}
					/>
					<Divider />
				</div>
				<div className="py-6 lg:px-0 lg:py-0">{children}</div>
			</div>
		</div>
	)
}
