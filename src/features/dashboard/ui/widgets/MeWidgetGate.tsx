'use client'

import { Icon } from '@iconify/react'
import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { buttonVariants } from '@/components/app-ui/button'
import { Skeleton } from '@/components/ui'
import { userQueries } from '@/entities/user'

export function MeWidgetGate({ children }: { children: React.ReactNode }) {
	const t = useTranslations()
	const { data: user, isLoading } = useQuery(userQueries.getMe())

	if (isLoading) {
		return (
			<div className="flex h-full flex-col gap-2 p-4">
				<Skeleton className="h-8 w-48" />
				<Skeleton className="h-full w-full" />
			</div>
		)
	}

	if (!user) {
		return (
			<div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
				<Icon
					className="text-foreground size-9"
					icon="lucide:lock-keyhole"
				/>
				<p className="text-foreground max-w-60 text-sm">
					{t('dashboard.loginRequired')}
				</p>
				<Link
					className={buttonVariants({
						size: 'sm',
						variant: 'primary',
					})}
					href="/auth"
				>
					{t('dashboard.signIn')}
				</Link>
			</div>
		)
	}

	return <>{children}</>
}
