'use client'

import { useSuspenseQuery } from '@tanstack/react-query'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { userQueries } from '@/entities/user'
import MeProfileHeader from '@/features/me/ui/components/MeProfileHeader'
import { useMiniApp } from '@/providers/MiniAppProvider'
import { cn } from '@/shared/lib/cn'
import PageTransitionEffect from '@/shared/transitionEffects/PageTransitionEffect'

export default function MeLayout({ children }: { children: React.ReactNode }) {
	const pathname = usePathname()
	const router = useRouter()
	const { isTelegram } = useMiniApp()
	const { data: user } = useSuspenseQuery(userQueries.getMe())

	const isOnboarding = pathname === '/me/onboarding'
	const isArticleEditor =
		pathname.startsWith('/me/articles/') && pathname.endsWith('/edit')

	useEffect(() => {
		if (!user.onboarded && !isOnboarding) {
			router.replace('/me/onboarding')
		}
	}, [user.onboarded, isOnboarding, router])

	if (!user.onboarded) {
		return <PageTransitionEffect>{children}</PageTransitionEffect>
	}

	if (isArticleEditor) {
		return <PageTransitionEffect>{children}</PageTransitionEffect>
	}

	return (
		<section
			className={cn(
				'mx-auto flex w-full flex-col gap-6',
				isTelegram
					? 'px-3 pt-6 pb-20 sm:px-6 lg:px-10 lg:pt-10 lg:pb-12'
					: 'px-2 pb-4 sm:px-4 lg:px-0'
			)}
		>
			<MeProfileHeader user={user} />
			<div className="min-w-0">
				<PageTransitionEffect>{children}</PageTransitionEffect>
			</div>
		</section>
	)
}
