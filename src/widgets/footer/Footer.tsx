'use client'

import { Icon } from '@iconify/react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { mtsExtended, mtsWide } from '@/app/fonts'
import { type FooterLink, footerDocs } from '@/constants/footer.const'
import { useUwuStore } from '@/stores/useUwu.store'

// HUGE thanks to KryptonFox (GitHub: @kryptonFox) for this code snippet <3
const BuildHash = () => {
	const sha = process.env.NEXT_PUBLIC_GIT_COMMIT_SHA

	return (
		<p className="flex items-center gap-1">
			<Icon
				aria-hidden
				className="text-foreground/50 size-4 shrink-0"
				icon="mdi:code-tags"
			/>
			<span
				className={`${mtsExtended.className} text-foreground/50 text-xs leading-none font-medium!`}
			>
				build@
				<Link
					className="text-foreground/60 hover:text-primary smooth font-mono hover:underline"
					href={`https://github.com/oarer/stalhub/tree/${sha}`}
					title={sha}
				>
					{sha?.slice(0, 7) ?? '404'}
				</Link>
			</span>
		</p>
	)
}

const UwuToggle = () => {
	const { uwuMode, toggleUwu } = useUwuStore()

	return (
		<button
			className={`${mtsWide.className} w-fit cursor-pointer text-sm font-medium! transition-colors duration-500 hover:text-pink-400 ${uwuMode ? 'text-pink-400' : 'text-muted-foreground'}`}
			onClick={toggleUwu}
			type="button"
		>
			{uwuMode ? 'no uwu plz' : 'uwu?'}
		</button>
	)
}

const FooterNav = ({ links }: { links: FooterLink[] }) => {
	const t = useTranslations()

	return (
		<nav className="flex items-start gap-1">
			<ul className="flex flex-wrap items-center gap-x-6 gap-y-1">
				{links.map((link) => (
					<li key={link.href}>
						<Link
							className="group flex items-center gap-1 rounded"
							href={link.href}
							title={t(link.title)}
						>
							<Icon
								aria-hidden
								className="text-muted-foreground/70 group-hover:text-primary smooth size-3.5 shrink-0"
								icon={link.icon}
							/>
							<span
								className={`${mtsWide.className} text-muted-foreground group-hover:text-foreground smooth text-[13px] font-medium!`}
							>
								{t(link.title)}
							</span>
						</Link>
					</li>
				))}
			</ul>
		</nav>
	)
}

export default function FooterLayout() {
	const t = useTranslations()
	const pathname = usePathname()
	const [mounted, setMounted] = useState(false)

	useEffect(() => {
		setMounted(true)
	}, [])

	if (!mounted) return null

	if (
		pathname.startsWith('/map') ||
		pathname.startsWith('/calcs/hideout') ||
		pathname.startsWith('/dashboard') ||
		pathname.startsWith('/me/onboarding')
	)
		return null

	return (
		<footer
			className="relative mx-auto flex size-full flex-col gap-3 overflow-hidden px-4 pt-16 pb-24 sm:px-6 lg:px-10 lg:pt-28 lg:pb-0"
			data-readability-ignore
		>
			<div className="flex flex-col items-start justify-between gap-4 xl:flex-row">
				<div className="flex flex-col items-start gap-2">
					<div className="flex flex-col gap-3 md:flex-row md:items-center">
						<p
							className={`${mtsExtended.className} text-foreground/70 text-[12px] font-medium! tracking-widest`}
							suppressHydrationWarning
						>
							{t('footer.brand', {
								year_start: '2025',
								year_current: new Date().getFullYear(),
							})}
						</p>
						<Icon
							aria-hidden
							className="text-foreground/70 hidden text-lg md:block"
							icon="lucide:dot"
						/>
						<div className='flex items-center gap-3'>
							<p
								className={`${mtsExtended.className} text-foreground/70 flex items-center gap-2 text-[12px] font-medium! tracking-widest`}
							>
								{t('footer.made_by')}
								<Link
									className="text-primary/60 hover:text-primary transition-colors duration-500"
									href="https://oarer.dev"
									rel="noopener noreferrer"
									target="_blank"
								>
									@oarer
								</Link>
							</p>
							<Icon
								aria-hidden
								className="text-primary/60 text-sm"
								icon="lucide:cookie"
							/>
						</div>
					</div>
					<UwuToggle />
					<BuildHash />
				</div>
				<FooterNav links={footerDocs} />
			</div>
			<div className="border-primary/50 flex flex-col gap-1 border-t py-2">
				<p
					className={`${mtsExtended.className} text-muted-foreground/50 text-[13px] font-medium!`}
				>
					{t('footer.project.with')}
					<Link
						className={`text-foreground/60 after:bg-primary hover:text-primary relative px-0! py-0! duration-300 after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-0 after:transition-all hover:after:w-full ${mtsExtended.className}`}
						data-readability-ignore
						href="https://github.com/oarer/stalhub"
					>
						{t('footer.project.open_source')}
					</Link>
					. {t('footer.project.license')}
					<Link
						className={`text-foreground/60 after:bg-primary hover:text-primary relative px-0! py-0! duration-300 after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-0 after:transition-all hover:after:w-full ${mtsExtended.className}`}
						data-readability-ignore
						href="https://www.gnu.org/licenses/gpl-3.0.html"
					>
						GPL-3.0
					</Link>
					.
				</p>
				<p
					className={`${mtsExtended.className} text-muted-foreground/40 text-[11px] font-medium! tracking-widest`}
				>
					Not an official EXBO East LLC service.
				</p>
			</div>
		</footer>
	)
}
