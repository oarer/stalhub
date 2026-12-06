'use client'

import { isAxiosError } from 'axios'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { CLink } from '@/components/ui/Link'
import { Skeleton } from '@/components/ui/Skeleton'
import { UNO_SKELETON_KEYS } from '../utils/uno.const'

function errorStatus(error: unknown): number | null {
	if (!isAxiosError(error)) return null
	return error.response?.status ?? null
}

function maintenanceMessage(error: unknown): string | null {
	if (!isAxiosError(error) || error.response?.status !== 503) return null
	const data = error.response.data as
		| { maintenance?: boolean; message?: string }
		| undefined
	if (!data?.maintenance) return null
	return data.message?.trim() || ''
}

export function UnoFeedback({
	isLoading,
	isError,
	error,
	onRetry,
	children,
}: {
	isLoading?: boolean
	isError?: boolean
	error?: unknown
	onRetry?: () => void
	children: React.ReactNode
}) {
	const t = useTranslations('uno')
	const pathname = usePathname()

	if (isLoading) {
		return (
			<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
				{UNO_SKELETON_KEYS.map((key) => (
					<Card.Root className="gap-0 overflow-hidden p-0" key={key}>
						<div className="border-border-secondary/60 border-b px-3 py-2">
							<Skeleton className="bg-muted-foreground/15 h-3 w-20" />
						</div>
						<div className="space-y-2 p-3">
							<Skeleton className="bg-muted-foreground/15 h-4 w-full" />
							<Skeleton className="bg-muted-foreground/15 h-4 w-4/5" />
							<Skeleton className="bg-muted-foreground/15 h-4 w-3/5" />
						</div>
					</Card.Root>
				))}
			</div>
		)
	}

	if (errorStatus(error) === 401) {
		const ref = encodeURIComponent(pathname || '/uno')
		return (
			<Alert.Root className="max-w-2xl" variant="destructive">
				<Alert.Title>{t('authRequired.title')}</Alert.Title>
				<Alert.Description className="mt-1 flex flex-wrap items-center gap-3">
					<span>{t('authRequired.description')}</span>
					<CLink
						href={`/auth?ref=${ref}`}
						size="sm"
						variant="outline"
					>
						{t('authRequired.login')}
					</CLink>
				</Alert.Description>
			</Alert.Root>
		)
	}

	const maintenance = maintenanceMessage(error)
	if (maintenance !== null) {
		return (
			<Alert.Root className="max-w-2xl" variant="destructive">
				<Alert.Title>{t('maintenance.title')}</Alert.Title>
				<Alert.Description className="mt-1">
					{maintenance || t('maintenance.description')}
				</Alert.Description>
			</Alert.Root>
		)
	}

	if (isError) {
		return (
			<Alert.Root className="max-w-2xl" variant="destructive">
				<Alert.Title>{t('error.title')}</Alert.Title>
				<Alert.Description className="mt-1 flex flex-wrap items-center gap-3">
					<span>{t('error.description')}</span>
					{onRetry && (
						<Button onClick={onRetry} size="sm" variant="outline">
							{t('retry')}
						</Button>
					)}
				</Alert.Description>
			</Alert.Root>
		)
	}
	return <>{children}</>
}
