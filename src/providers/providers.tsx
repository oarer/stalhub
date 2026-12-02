'use client'

import { usePathname } from 'next/navigation'
import { type ReactNode, useEffect } from 'react'
import { Toaster } from 'sonner'
import { useAuthStore } from '@/entities/session'
import { userService } from '@/entities/user'
import { BannedView, useBanStore } from '@/features/errors'
import { UwuProvider } from '@/providers/uwuProvider'
import { configureApiClient } from '@/shared/api/client'
import CommissionCacheGuard from './CommissionCacheGuard'
import QueryProvider from './QueryProvider'

configureApiClient({
	onBanned: (reason, expireIn) => {
		useBanStore.getState().setBanned(true, reason, expireIn)
	},
	onUnauthorized: () => {
		useAuthStore.getState().setUser(null)
	},
})

interface Props {
	children: ReactNode
}

export default function Providers({ children }: Props) {
	const pathname = usePathname()
	const isBanned = useBanStore((s) => s.isBanned)
	const setUser = useAuthStore((s) => s.setUser)

	useEffect(() => {
		if (pathname.startsWith('/auth')) {
			setUser(null)
			return
		}

		const controller = new AbortController()
		let active = true

		userService
			.getMe({ signal: controller.signal })
			.then((user) => {
				if (active) setUser(user)
			})
			.catch(() => {
				if (active && !controller.signal.aborted) setUser(null)
			})

		console.log(
			`%cЧувак, ты думал тут что-то будет?\n` +
				`%cДавай, закрывай девтулс и продолжай пользоваться сайтом`,
			'font-size: 1.5rem; color: #EA9D9E; font-weight: bold;',
			'font-size: 1.2rem; color: #4caf50; font-style: italic;'
		)
		return () => {
			active = false
			controller.abort()
		}
	}, [pathname, setUser])

	if (isBanned) {
		return (
			<QueryProvider>
				<CommissionCacheGuard />
				<UwuProvider>
					<Toaster position="bottom-right" />
					<BannedView />
				</UwuProvider>
			</QueryProvider>
		)
	}

	return (
		<QueryProvider>
			<CommissionCacheGuard />
			<UwuProvider>
				<Toaster position="bottom-right" />
				{children}
			</UwuProvider>
		</QueryProvider>
	)
}
