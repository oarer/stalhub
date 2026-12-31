'use client'

import { Icon } from '@iconify/react'
import NextLink from 'next/link'
import { Card, UserAvatar } from '@/components/ui'
import type { User } from '@/entities/user'

export function DashboardProfileCard({
	user,
	loggingOut,
	onLogout,
}: {
	user: User | null
	loggingOut: boolean
	onLogout: () => void
}) {
	return (
		<Card.Root className="-mx-3 px-0! py-0!">
			{user ? (
				<div className="flex items-center gap-3 px-3 py-3">
					<div className="relative flex size-9 items-center justify-center overflow-hidden rounded-xl">
						<UserAvatar
							className="size-9 rounded-xl"
							height={36}
							id={user.id}
							username={user.username}
							width={36}
						/>
					</div>
					<div className="flex min-w-0 flex-1 flex-col">
						<span className="truncate text-xs font-semibold text-white">
							{user.name ?? user.username}
						</span>
						<span className="text-muted-foreground truncate font-mono text-[0.5625rem]">
							@{user.username}
						</span>
					</div>
					<button
						aria-label="Выйти"
						className="smooth text-muted-foreground hover:text-destructive cursor-pointer disabled:opacity-40"
						disabled={loggingOut}
						onClick={onLogout}
						type="button"
					>
						<Icon icon="lucide:log-out" />
					</button>
				</div>
			) : (
				<NextLink
					className="smooth text-muted-foreground hover:bg-accent hover:text-foreground flex items-center gap-3 px-3 py-3 text-xs font-semibold"
					href="/auth"
				>
					<Icon className="size-4" icon="lucide:log-in" />
					Войти
				</NextLink>
			)}
		</Card.Root>
	)
}
