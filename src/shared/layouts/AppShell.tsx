'use client'

import type { ReactNode } from 'react'
import { useEffect, useState } from 'react'
import { DashboardLayout } from '@/components/dashboard-sidebar'
import MobileHeader from '@/components/mobile-header'
import { useMiniApp } from '@/providers/MiniAppProvider'
import { cn } from '@/shared/lib/cn'
import { useSidebarStore } from '@/stores/useSidebar.store'
import AppSidebar from '@/widgets/nav/AppSidebar'
import MobileNavbar from '@/widgets/nav/MobileNavbar'

type AppShellProps = {
	footer?: ReactNode
	children: ReactNode
}

export default function AppShell({ footer, children }: AppShellProps) {
	const { isTelegram } = useMiniApp()
	const collapsed = useSidebarStore((s) => s.collapsed)
	const [mounted, setMounted] = useState(false)

	useEffect(() => {
		setMounted(true)
	}, [])

	if (!isTelegram) {
		return (
			<div className="bg-background relative flex min-h-screen flex-col text-white">
				<MobileHeader />
				<DashboardLayout footer={footer}>{children}</DashboardLayout>
			</div>
		)
	}

	const isCollapsed = mounted && collapsed

	return (
		<>
			<AppSidebar />
			<MobileNavbar />
			<main
				className={cn(
					'min-h-screen pb-[calc(3.5rem+env(safe-area-inset-bottom,0px))] pl-0 transition-[padding] duration-300 ease-in-out sm:pb-0',
					isCollapsed ? 'sm:pl-16' : 'sm:pl-72'
				)}
			>
				{children}
			</main>
		</>
	)
}
