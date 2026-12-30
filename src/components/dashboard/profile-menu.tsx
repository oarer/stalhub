'use client'

import { Icon } from '@iconify/react'
import { useRouter } from 'next/navigation'
import {
	Dropdown,
	DropdownContent,
	DropdownItem,
	DropdownLabel,
	DropdownSeparator,
	DropdownTrigger,
	Tooltip,
	UserAvatar,
} from '@/components/ui'
import type { User } from '@/entities/user'

export function ProfileMenu({
	user,
	onLogout,
	loggingOut,
	side,
	compact = false,
	tooltipPosition = 'right',
	align = 'end',
}: {
	user: User | null
	onLogout: () => void
	loggingOut?: boolean
	side: 'top' | 'bottom'
	compact?: boolean
	tooltipPosition?: 'left' | 'right'
	align?: 'start' | 'end'
}) {
	const router = useRouter()
	const displayName = user?.name ?? user?.username ?? 'Гость'

	const trigger = (
		<DropdownTrigger
			aria-label="Меню профиля"
			className={
				compact
					? 'border-border/60 bg-card/30 hover:border-primary/40 hover:bg-accent/40 flex size-11 items-center justify-center overflow-hidden rounded-xl border'
					: 'border-border/60 bg-card/30 hover:border-primary/40 hover:bg-accent/40 h-9 gap-1 rounded-xl border pr-1.5 pl-0.5'
			}
		>
			{user ? (
				<UserAvatar
					className="size-8 rounded-[0.625rem]"
					height={32}
					id={user.id}
					username={user.username}
					width={32}
				/>
			) : (
				<span className="text-muted-foreground flex size-8 items-center justify-center rounded-[0.625rem]">
					<Icon className="size-4" icon="lucide:user" />
				</span>
			)}
			{compact ? null : (
				<Icon
					className="text-muted-foreground size-3.5"
					icon="lucide:chevron-down"
				/>
			)}
		</DropdownTrigger>
	)

	return (
		<Dropdown.Root className="shrink-0">
			{compact ? (
				<Tooltip.Root delay={150} position={tooltipPosition}>
					<Tooltip.Trigger asChild>{trigger}</Tooltip.Trigger>
					<Tooltip.Content>{displayName}</Tooltip.Content>
				</Tooltip.Root>
			) : (
				trigger
			)}
			<DropdownContent align={align} className="w-56" side={side}>
				<DropdownLabel>{displayName}</DropdownLabel>
				{user ? (
					<DropdownItem
						icon={<Icon icon="lucide:user-round" />}
						onClick={() => router.push('/me')}
					>
						Профиль
					</DropdownItem>
				) : null}
				<DropdownItem
					icon={<Icon icon="lucide:settings" />}
					onClick={() => router.push('/settings')}
				>
					Настройки
				</DropdownItem>
				<DropdownSeparator />
				{user ? (
					<DropdownItem
						danger
						disabled={loggingOut}
						icon={<Icon icon="lucide:log-out" />}
						onClick={onLogout}
					>
						Выйти
					</DropdownItem>
				) : (
					<DropdownItem
						icon={<Icon icon="lucide:log-in" />}
						onClick={() => router.push('/auth')}
					>
						Войти
					</DropdownItem>
				)}
			</DropdownContent>
		</Dropdown.Root>
	)
}
