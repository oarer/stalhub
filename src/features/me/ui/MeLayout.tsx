'use client'

import { useSuspenseQuery } from '@tanstack/react-query'
import { usePathname, useRouter } from 'next/navigation'
import { Suspense, useEffect } from 'react'
import { userQueries } from '@/entities/user'
import { usePatchMe } from '@/features/me/ui/hooks/usePatchMe'
import ClassicLayout from '@/features/me/ui/layouts/ClassicLayout'
import CompactLayout from '@/features/me/ui/layouts/CompactLayout'
import ModernLayout from '@/features/me/ui/layouts/ModernLayout'
import MobileMeNav from '@/features/me/ui/MobileMeNav'
import PageTransitionEffect from '@/shared/transitionEffects/PageTransitionEffect'

export default function MeLayout({ children }: { children: React.ReactNode }) {
	const pathname = usePathname()
	const router = useRouter()
	const { data: user } = useSuspenseQuery(userQueries.getMe())
	const { data: unreadCount } = useSuspenseQuery(userQueries.getUnreadCount())
	const userCardUpdateMutation = usePatchMe()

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

	const animatedChildren = (
		<PageTransitionEffect>{children}</PageTransitionEffect>
	)

	const layoutProps = {
		children: animatedChildren,
		user,
		unreadCount,
		pathname,
		onCardChange: userCardUpdateMutation.mutate,
	}

	const layout = user.customization.layout

	return (
		<>
			{layout === 'MODERN' ? (
				<ModernLayout {...layoutProps} />
			) : layout === 'COMPACT' ? (
				<CompactLayout {...layoutProps} />
			) : (
				<ClassicLayout {...layoutProps} />
			)}
			<Suspense fallback={null}>
				<MobileMeNav />
			</Suspense>
		</>
	)
}
