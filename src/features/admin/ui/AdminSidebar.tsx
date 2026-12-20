'use client'

import { Icon } from '@iconify/react'
import { motion } from 'motion/react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Button } from '@/components/app-ui/button'
import { cn } from '@/shared/lib/cn'

const groups: {
	title: string
	tabs: { title: string; href: string; icon: string }[]
}[] = [
	{
		title: 'admin.sidebar.group.overview',
		tabs: [
			{
				title: 'admin.sidebar.dashboard',
				href: '/admin',
				icon: 'lucide:layout-dashboard',
			},
		],
	},
	{
		title: 'admin.sidebar.group.users',
		tabs: [
			{
				title: 'admin.sidebar.users',
				href: '/admin/users',
				icon: 'lucide:users',
			},
			{
				title: 'admin.sidebar.roles',
				href: '/admin/roles',
				icon: 'lucide:shield',
			},
			{
				title: 'admin.sidebar.permissions',
				href: '/admin/permissions',
				icon: 'lucide:key',
			},
			{
				title: 'admin.sidebar.badges',
				href: '/admin/badges',
				icon: 'lucide:award',
			},
			{
				title: 'admin.sidebar.achievements',
				href: '/admin/achievements',
				icon: 'lucide:trophy',
			},
			{
				title: 'admin.sidebar.awards',
				href: '/admin/awards',
				icon: 'lucide:medal',
			},
		],
	},
	{
		title: 'admin.sidebar.group.content',
		tabs: [
			{
				title: 'admin.sidebar.articles',
				href: '/admin/articles',
				icon: 'lucide:book-open',
			},
			{
				title: 'admin.sidebar.builds',
				href: '/admin/builds',
				icon: 'lucide:box',
			},
			{
				title: 'admin.sidebar.arts',
				href: '/admin/arts',
				icon: 'lucide:palette',
			},
			{
				title: 'admin.sidebar.feedSources',
				href: '/admin/feed-sources',
				icon: 'lucide:rss',
			},
			{
				title: 'admin.sidebar.feedCategories',
				href: '/admin/feed-categories',
				icon: 'lucide:tags',
			},
		],
	},
	{
		title: 'admin.sidebar.group.game',
		tabs: [
			{
				title: 'admin.sidebar.clans',
				href: '/admin/clans',
				icon: 'lucide:flag',
			},
			{
				title: 'admin.sidebar.disputes',
				href: '/admin/disputes',
				icon: 'lucide:scale',
			},
			{
				title: 'admin.sidebar.players',
				href: '/admin/players',
				icon: 'lucide:gamepad-2',
			},
			{
				title: 'admin.sidebar.scNodes',
				href: '/admin/sc-nodes',
				icon: 'lucide:server',
			},
		],
	},
	{
		title: 'admin.sidebar.group.system',
		tabs: [
			{
				title: 'admin.sidebar.notifications',
				href: '/admin/notifications',
				icon: 'lucide:bell',
			},
			{
				title: 'admin.sidebar.moderation',
				href: '/admin/moderation',
				icon: 'lucide:scan-search',
			},
			{
				title: 'admin.sidebar.bans',
				href: '/admin/bans',
				icon: 'lucide:shield-ban',
			},
			{
				title: 'admin.sidebar.audit',
				href: '/admin/audit',
				icon: 'lucide:scroll-text',
			},
			{
				title: 'admin.sidebar.health',
				href: '/admin/health',
				icon: 'lucide:heart-pulse',
			},
			{
				title: 'admin.sidebar.metrics',
				href: '/admin/metrics',
				icon: 'lucide:gauge',
			},
			{
				title: 'admin.sidebar.uno',
				href: '/admin/uno',
				icon: 'lucide:shield-alert',
			},
			{
				title: 'admin.sidebar.hotAuction',
				href: '/admin/hot-auction',
				icon: 'lucide:radio-tower',
			},
		],
	},
]

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
	const pathname = usePathname()
	const t = useTranslations()

	return (
		<div className="flex flex-col gap-4">
			{groups.map((group) => (
				<div className="flex flex-col gap-1" key={group.title}>
					<p className="mb-1 px-2 text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
						{t(group.title)}
					</p>
					{group.tabs.map((tab) => {
						const isActive =
							tab.href === '/admin'
								? pathname === '/admin'
								: pathname.startsWith(tab.href)
						return (
							<Link
								className={cn(
									'hover:bg-accent flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 transition-all duration-500',
									isActive && 'bg-accent hover:brightness-125'
								)}
								href={tab.href}
								key={tab.href}
								onClick={onNavigate}
							>
								<Icon
									className={cn(
										'text-xl',
										isActive && 'text-primary'
									)}
									icon={tab.icon}
								/>
								<p
									className={cn(
										'text-sm font-semibold',
										isActive && 'text-primary'
									)}
								>
									{t(tab.title)}
								</p>
							</Link>
						)
					})}
				</div>
			))}
		</div>
	)
}

export default function AdminSidebar() {
	const [isOpen, setIsOpen] = useState(false)
	const [mounted, setMounted] = useState(false)
	const t = useTranslations()

	useEffect(() => {
		setMounted(true)
	}, [])

	useEffect(() => {
		if (!isOpen) return
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') setIsOpen(false)
		}
		document.addEventListener('keydown', onKey)
		return () => document.removeEventListener('keydown', onKey)
	}, [isOpen])

	useEffect(() => {
		if (!isOpen) return
		const prev = document.body.style.overflow
		document.body.style.overflow = 'hidden'
		return () => {
			document.body.style.overflow = prev
		}
	}, [isOpen])

	const close = () => setIsOpen(false)

	return (
		<>
			<motion.button
				aria-label="Open admin navigation"
				className="border-primary/60 bg-card fixed bottom-7 left-1/2 z-99999 flex -translate-x-1/2 cursor-pointer items-center justify-center gap-2 rounded-full border-2 p-2 shadow-lg backdrop-blur-md lg:hidden"
				onClick={() => setIsOpen(true)}
				type="button"
				whileTap={{ scale: 0.9 }}
			>
				<Icon className="text-lg" icon="lucide:menu" />
				<p className="font-semibold">{t('me.menu')}</p>
			</motion.button>

			{mounted &&
				createPortal(
					<motion.div
						animate={{ opacity: isOpen ? 1 : 0 }}
						className={cn(
							'fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden',
							isOpen
								? 'pointer-events-auto'
								: 'pointer-events-none'
						)}
						initial={{ opacity: 0 }}
						onClick={close}
						style={{ visibility: isOpen ? 'visible' : 'hidden' }}
						transition={{ duration: 0.2 }}
					>
						<motion.aside
							animate={{ x: isOpen ? 0 : '-100%' }}
							className="bg-card absolute inset-y-0 left-0 z-10 flex w-72 flex-col gap-4 overflow-y-auto px-4 py-6 pt-32 shadow-xl"
							initial={{ x: '-100%' }}
							transition={{
								type: 'spring',
								damping: 28,
								stiffness: 300,
							}}
						>
							<div className="flex items-center justify-between">
								<p className="text-lg font-semibold">
									{t('admin.sidebar.title')}
								</p>
								<Button
									className="p-1.5"
									onClick={close}
									variant="ghost"
								>
									<Icon className="text-lg" icon="lucide:x" />
								</Button>
							</div>
							<div className="min-h-0 flex-1 overflow-y-auto mask-y-from-97% mask-y-to-100%">
								<SidebarContent onNavigate={close} />
							</div>
						</motion.aside>
					</motion.div>,
					document.body
				)}

			<aside className="border-primary/2 bg-background/80 sticky top-0 hidden h-dvh w-64 shrink-0 overflow-y-auto border-r-2 px-4 pt-32 pb-6 lg:block">
				<SidebarContent />
			</aside>
		</>
	)
}
