'use client'

import { Icon } from '@iconify/react'
import Image from 'next/image'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { Button, UserAvatar } from '@/components/ui'
import type { User } from '@/entities/user'

const SZREPORT_VARIANTS = [
	{
		image: '/public/images/szreport/report.jpg',
		titleKey: 'nav.sz_report.news',
		href: 'https://t.me/+RNCSnbFYQt1lZDAy',
	},
	{
		image: '/public/images/szreport/promo.jpg',
		titleKey: 'nav.sz_report.promo',
		href: 'https://t.me/+uWz2wu5Biak1ZGEy',
	},
] as const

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
	const t = useTranslations()
	const [szReportIndex, setSzReportIndex] = useState(0)

	useEffect(() => {
		setSzReportIndex(Math.floor(Math.random() * SZREPORT_VARIANTS.length))
	}, [])

	const szReport = SZREPORT_VARIANTS[szReportIndex]
	const szReportTitle = t(szReport.titleKey)

	return (
		<header className="border-border/60 bg-card/85 sticky top-3 z-40 mx-3 flex h-14 items-center justify-between gap-2 rounded-2xl border px-3 shadow-2xl shadow-black/30 backdrop-blur-xl lg:hidden">
			<Link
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
			</Link>
			<div className="flex shrink-0 items-center gap-1.5">
				<Link
					aria-label={szReportTitle}
					className="smooth hover:bg-accent flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl transition-colors"
					href={szReport.href}
					rel="noopener noreferrer"
					target="_blank"
					title={szReportTitle}
				>
					<Image
						alt="szreport"
						className="rounded-lg"
						height={32}
						src={szReport.image}
						width={32}
					/>
				</Link>
				<Button
					aria-label="Поиск"
					onClick={onSearch}
					size={'icon'}
					variant={'ghost'}
				>
					<Icon className="size-4" icon="lucide:search" />
				</Button>
				<Button
					aria-expanded={menuOpen}
					aria-label="Открыть меню"
					className="p-0!"
					onClick={onOpenMenu}
					type="button"
					variant={'outline'}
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
				</Button>
			</div>
		</header>
	)
}
