'use client'

import { Icon } from '@iconify/react'
import Image from 'next/image'
import NextLink from 'next/link'
import { UserAvatar } from '@/components/ui'
import type { User } from '@/entities/user'

export function MobileHeaderBar({
	user,
	menuOpen,
	onOpenMenu,
	onSearch,
}: {
	user: User | null | undefined
	menuOpen: boolean
	onOpenMenu: () => void
	onSearch: () => void
}) {
	return (
		<header className="border-border/60 bg-card/85 sticky top-3 z-40 mx-3 flex h-14 items-center justify-between gap-2 rounded-2xl border px-3 shadow-2xl shadow-black/30 backdrop-blur-xl lg:hidden">
			<NextLink
				className="group flex min-w-0 shrink items-center gap-2.5"
				href="/"
			>
				<Image
					alt="Stalhub"
					className="size-5 shrink-0"
					height={20}
					src="/logo.svg"
					width={20}
				/>
				<span className="smooth truncate text-xs font-semibold text-white group-hover:text-white/80">
					stalhub
				</span>
			</NextLink>
			<div className="flex shrink-0 items-center gap-1.5">
				<button
					aria-label="Поиск"
					className="smooth text-muted-foreground hover:bg-card hover:text-foreground focus-visible:ring-ring flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl focus-visible:ring-2 focus-visible:outline-none"
					onClick={onSearch}
					type="button"
				>
					<Icon className="size-4" icon="lucide:search" />
				</button>
				<button
					aria-expanded={menuOpen}
					aria-label="Открыть меню"
					className="smooth border-border/60 hover:border-primary/40 focus-visible:ring-ring relative flex size-10 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl border bg-white/2 text-white/60 focus-visible:ring-2 focus-visible:outline-none"
					onClick={onOpenMenu}
					type="button"
				>
					{user ? (
						<UserAvatar
							className="size-full rounded-xl"
							height={40}
							id={user.id}
							username={user.username}
							width={40}
						/>
					) : (
						<Icon className="size-4.5" icon="lucide:menu" />
					)}
				</button>
			</div>
		</header>
	)
}
