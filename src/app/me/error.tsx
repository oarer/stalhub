'use client'

import { Icon } from '@iconify/react'
import axios from 'axios'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useEffect } from 'react'
import { CLink } from '@/components/ui/Link'
import { ErrorContent } from '@/features/errors'

function getResponseStatus(error: unknown): number | undefined {
	if (axios.isAxiosError(error)) {
		return error.response?.status
	}
	if (
		error &&
		typeof error === 'object' &&
		'response' in error &&
		error.response &&
		typeof error.response === 'object' &&
		'status' in error.response &&
		typeof error.response.status === 'number'
	) {
		return error.response.status
	}
	return undefined
}

function isUnauthorized(error: unknown): boolean {
	const status = getResponseStatus(error)
	return status === 401 || status === 422
}

export default function MeError({
	error,
}: {
	error: Error & { digest?: string }
	reset: () => void
}) {
	const t = useTranslations()
	const router = useRouter()
	const unauthorized = isUnauthorized(error)

	useEffect(() => {
		if (unauthorized) {
			const { pathname, search } = window.location
			const ref = encodeURIComponent(`${pathname}${search}`)
			router.replace(`/auth?ref=${ref}`)
		}
	}, [unauthorized, router])

	if (unauthorized) {
		return (
			<section className="mx-auto flex min-h-dvh w-full max-w-lg flex-col items-center justify-center gap-4 px-4 py-8 text-center">
				<Icon
					className="text-accent animate-spin text-4xl"
					icon="lucide:loader-circle"
				/>
				<p className="text-foreground text-sm font-medium">
					{t('auth.error')}
				</p>
				<CLink href="/auth" variant="outline">
					{t('auth.login')}
				</CLink>
			</section>
		)
	}

	return (
		<section className="mx-auto flex min-h-dvh w-full max-w-lg flex-col items-center justify-center px-4 py-8">
			<ErrorContent
				buttonIcon="lucide:rotate-ccw"
				buttonLabel={t('errors.globalError.buttonLabel')}
				description={t('errors.routeError.description')}
				onButtonClick={() => window.location.reload()}
			/>
		</section>
	)
}
