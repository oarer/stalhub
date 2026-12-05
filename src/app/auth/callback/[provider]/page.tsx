'use client'

import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'
import { mtsExtended } from '@/app/fonts'
import { toast } from '@/components/ui/Toast'
import { userService } from '@/entities/user'
import {
	clearDesktopIntent,
	getDesktopIntent,
	issueDesktopLoginUrl,
} from '@/services/auth/desktop-auth'
import { discordAuthService } from '@/services/auth/discord/discord.service'
import { exboAuthService } from '@/services/auth/exbo/auth.service'
import { telegramAuthService } from '@/services/auth/telegram/telegram.service'
import { consumeAuthReturn } from '@/shared/lib/return-to'

type Provider = 'discord' | 'telegram' | 'exbo'

export default function CallbackPage() {
	const router = useRouter()
	const params = useParams()
	const searchParams = useSearchParams()
	const t = useTranslations()
	const [desktopComplete, setDesktopComplete] = useState(false)

	const called = useRef(false)

	useEffect(() => {
		if (called.current) return
		called.current = true
		let cancelled = false

		const provider = params.provider as Provider
		const code = searchParams.get('code')
		const state = searchParams.get('state')

		if (!provider || !code) {
			router.replace('/auth')
			return
		}

		const handle = async () => {
			switch (provider) {
				case 'discord':
					await discordAuthService.handleCallback(
						code,
						state ?? undefined
					)
					break
				case 'telegram':
				case 'exbo':
					if (!state) {
						toast.error(t('auth.error'), { id: 'auth-error' })
						return
					}
					await (provider === 'telegram'
						? telegramAuthService
						: exboAuthService
					).handleCallback(code, state)
					break
			}
			if (getDesktopIntent()) {
				try {
					const url = await issueDesktopLoginUrl()
					if (cancelled) return
					clearDesktopIntent()
					setDesktopComplete(true)
					window.location.replace(url)
					return
				} catch {
					// fall through to web onboarding
				}
			}
			if (cancelled) return

			try {
				const user = await userService.getMe({ noServerCache: true })
				if (cancelled) return
				const isGuest = user.roles?.some((r) => r.name === 'clan_guest')
				if (!user.onboarded) {
					window.location.replace('/me/onboarding')
					return
				}
				window.location.replace(
					isGuest ? '/me/clan' : (consumeAuthReturn() ?? '/me')
				)
			} catch {
				window.location.replace(consumeAuthReturn() ?? '/me/onboarding')
			}
		}

		handle().catch(() => {
			toast.error(t('auth.error'), { id: 'auth-error' })
		})

		return () => {
			cancelled = true
		}
	}, [router, params, searchParams, t])

	return (
		<section className="mx-auto flex min-h-screen items-center justify-center gap-4 px-3">
			{desktopComplete ? (
				<div className="flex flex-col items-center gap-3 text-center">
					<h1
						className={`${mtsExtended.className} text-2xl font-medium`}
					>
						{t('auth.success')}
					</h1>
					<p className="text-foreground text-sm font-medium">
						{t('auth.closePage')}
					</p>
				</div>
			) : (
				<h1
					className={`${mtsExtended.className} animate-pulse text-2xl font-medium tracking-widest uppercase`}
				>
					{t('auth.title')}
				</h1>
			)}
		</section>
	)
}
