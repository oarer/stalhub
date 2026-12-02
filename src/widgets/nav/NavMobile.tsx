'use client'

import { Icon } from '@iconify/react'
import { AnimatePresence, motion } from 'motion/react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useTheme } from 'next-themes'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { unbounded } from '@/app/fonts'
import ItemSearchModal from '@/components/modals/ItemSearch'
import { Accordion } from '@/components/ui/Accordion'
import { Switch } from '@/components/ui/Switch'
import { DropDownMobile, MobileLinks } from '@/constants/nav.const'
import { themes } from '@/constants/themes.const'
import useClickOutside from '@/hooks/useClickOutside'
import useSvg from '@/hooks/useSvg'
import { getLocale } from '@/lib/getLocale'
import { useSettingsStore } from '@/stores/useSettings.store'
import type { AccordionItem } from '@/types/ui/accordion.type'
import WinterToggle from './components/WinterToggle'

const locales = [
	{ code: 'ru', title: 'Русский', iconName: 'twemoji:flag-russia' },
	{ code: 'en', title: 'English', iconName: 'twemoji:flag-united-kingdom' },
	{ code: 'es', title: 'Español', iconName: 'twemoji:flag-spain' },
	{ code: 'fr', title: 'Français', iconName: 'twemoji:flag-france' },
	{ code: 'ko', title: '한국어', iconName: 'twemoji:flag-south-korea' },
]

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

export default function NavMobile() {
	const svgPath = useSvg()
	const [isMenuOpen, setIsMenuOpen] = useState(false)

	const menuRef = useRef<HTMLDivElement>(null)
	const buttonRef = useRef<HTMLButtonElement>(null)

	const t = useTranslations()
	const { theme, setTheme } = useTheme()
	const router = useRouter()
	const { showUno, setShowUno } = useSettingsStore()
	const [currentLocale, setCurrentLocale] = useState('en')
	const [szReportIndex, setSzReportIndex] = useState(0)

	useEffect(() => {
		setCurrentLocale(getLocale())
	}, [])

	useEffect(() => {
		setSzReportIndex(Math.floor(Math.random() * SZREPORT_VARIANTS.length))
	}, [])

	const szReport = SZREPORT_VARIANTS[szReportIndex]

	const handleLocaleChange = useCallback(
		(locale: string) => {
			document.cookie = `lang=${locale}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax`
			setCurrentLocale(locale)
			setIsMenuOpen(false)
			router.refresh()
		},
		[router]
	)

	const settingsAccordionItems: AccordionItem[] = useMemo(() => {
		const currentLocaleData = locales.find((l) => l.code === currentLocale)
		const currentThemeData = themes.find((th) => th.name === theme)
		return [
			{
				key: 'language',
				title: `${currentLocaleData?.title ?? 'English'}`,
				icon: currentLocaleData?.iconName ?? 'twemoji:flag-white',
				content: (
					<>
						{locales.map((loc) => (
							<button
								className={`flex w-full cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 transition-all duration-300 hover:opacity-70 active:opacity-50 ${
									currentLocale === loc.code && 'text-primary'
								}`}
								key={loc.code}
								onClick={() => handleLocaleChange(loc.code)}
								type="button"
							>
								<Icon className="text-xl" icon={loc.iconName} />
								<p className="font-semibold">{loc.title}</p>
							</button>
						))}
					</>
				),
			},
			{
				key: 'theme',
				title: t(currentThemeData?.title ?? 'themes.system'),
				icon: currentThemeData?.iconName ?? 'lucide:laptop-minimal',
				content: (
					<>
						{themes.map((th) => (
							<button
								className={`flex w-full cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 transition-all duration-300 hover:opacity-70 active:opacity-50 ${
									theme === th.name ? 'text-primary' : ''
								}`}
								key={th.name}
								onClick={() => {
									setTheme(th.name)
									setIsMenuOpen(false)
								}}
								type="button"
							>
								<Icon className="text-xl" icon={th.iconName} />
								<p className="font-semibold">{t(th.title)}</p>
							</button>
						))}
					</>
				),
			},
		]
	}, [handleLocaleChange, theme, setTheme, currentLocale, t])

	const dropdownItems = useMemo(
		() => DropDownMobile(t, () => setIsMenuOpen(false)),
		[t]
	)

	useClickOutside(menuRef, () => setIsMenuOpen(false), buttonRef)

	const menu =
		typeof document === 'undefined'
			? null
			: createPortal(
					<AnimatePresence>
						{isMenuOpen && (
							<>
								<motion.div
									animate={{ opacity: 1 }}
									aria-hidden="true"
									className="fixed inset-0 z-91 bg-black/40 backdrop-blur-sm"
									exit={{ opacity: 0 }}
									initial={{ opacity: 0 }}
									onClick={() => setIsMenuOpen(false)}
								/>

								<motion.div
									animate={{ opacity: 1, y: 0, scale: 1 }}
									className="fixed top-8 left-1/2 z-99 flex w-[92%] -translate-x-1/2 flex-col gap-4 xl:w-[30%]"
									exit={{ opacity: 0, y: -10, scale: 0.95 }}
									initial={{
										opacity: 0,
										y: -10,
										scale: 0.95,
									}}
									ref={menuRef}
									transition={{
										duration: 0.2,
										ease: 'easeOut',
									}}
								>
									<div className="max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain pb-4">
										<div className="flex flex-col gap-4 p-1">
											<div className="bg-card ring-primary/50 flex flex-col gap-4 rounded-xl p-6 shadow-lg ring-2">
												<Link
													className="flex items-center justify-center gap-3 transition-all duration-500 hover:opacity-80 active:scale-95"
													href="/"
													onClick={() =>
														setIsMenuOpen(false)
													}
												>
													<Image
														alt="logo"
														height={34}
														src={`${svgPath}logo.svg`}
														width={34}
													/>
													<h1
														className={`${unbounded.className} text-2xl`}
													>
														StalHub
													</h1>
												</Link>
											</div>

											<div className="bg-card ring-primary/50 flex flex-col gap-4 rounded-xl p-4 shadow-lg ring-2">
												<Link
													className="flex items-center gap-3 transition-all duration-300 hover:opacity-70 active:opacity-50"
													href={szReport.href}
													onClick={() =>
														setIsMenuOpen(false)
													}
													rel="noopener noreferrer"
													target="_blank"
												>
													<Image
														alt="szreport"
														className="rounded-lg"
														height={30}
														src={szReport.image}
														width={30}
													/>
													<span className="text-primary">
														{t(szReport.titleKey)}
													</span>
													<Icon
														className="ml-auto size-5"
														icon="lucide:external-link"
													/>
												</Link>
											</div>

											<div className="bg-card ring-primary/50 flex flex-col gap-4 rounded-xl p-4 shadow-lg ring-2">
												<Accordion
													className="flex flex-col gap-4"
													disableEntranceAnimation
													items={dropdownItems}
													selectionMode="single"
													size="sm"
												/>
											</div>
											<div className="bg-card ring-primary/50 flex flex-col gap-4 rounded-xl p-4 shadow-lg ring-2">
												<ItemSearchModal
													trigger={
														<button
															className="border-primary/30 bg-accent/60 flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg border-2 px-4 py-2 text-left transition-all duration-300 hover:opacity-70 active:opacity-50"
															type="button"
														>
															<span className="flex items-center gap-3">
																<Icon
																	className="text-xl"
																	icon="lucide:search"
																/>
																<span className="font-semibold">
																	{t(
																		'modals.search.title'
																	)}
																</span>
															</span>
															<Icon
																className="text-foreground text-lg"
																icon="lucide:corner-down-left"
															/>
														</button>
													}
												/>
												<Accordion
													className="flex flex-col gap-4"
													disableEntranceAnimation
													items={
														settingsAccordionItems
													}
													selectionMode="single"
													size="sm"
												/>
												<div className="flex items-center gap-3 px-2 py-1">
													<Icon
														className="text-xl"
														icon="lucide:radar"
													/>
													<p className="font-semibold">
														{t('nav.uno')}
													</p>
													<Switch
														aria-label={t(
															'nav.uno'
														)}
														checked={showUno}
														className="ml-auto"
														onCheckedChange={
															setShowUno
														}
													/>
												</div>
												<WinterToggle />
											</div>
											<div className="bg-card ring-primary/50 flex flex-col gap-4 rounded-xl p-4 shadow-lg ring-2">
												{MobileLinks.map((link) => (
													<Link
														className="flex items-center gap-2 transition-all duration-300 hover:opacity-70 active:opacity-50"
														href={link.href}
														key={link.title}
														onClick={() =>
															setIsMenuOpen(false)
														}
													>
														<Icon
															className="text-2xl"
															icon={link.iconName}
														/>
														<span className="font-semibold">
															{link.title}
														</span>
														<Icon
															className="ml-auto size-5"
															icon="lucide:external-link"
														/>
													</Link>
												))}
											</div>
										</div>
									</div>
								</motion.div>
							</>
						)}
					</AnimatePresence>,
					document.body
				)

	return (
		<>
			<button
				aria-controls="mobile-menu"
				aria-expanded={isMenuOpen}
				className="relative z-50 flex cursor-pointer items-center justify-center p-2"
				onClick={() => setIsMenuOpen((prev) => !prev)}
				ref={buttonRef}
				type="button"
			>
				<div
					className={`absolute transition-opacity duration-300 ${
						isMenuOpen ? 'opacity-0' : 'opacity-100'
					}`}
				>
					<Icon
						className="text-2xl text-black dark:text-white"
						icon="lucide:menu"
					/>
				</div>

				<div
					className={`absolute transition-opacity duration-300 ${
						isMenuOpen ? 'opacity-100' : 'opacity-0'
					}`}
				>
					<Icon
						className="text-3xl text-black dark:text-white"
						icon="material-symbols:close"
					/>
				</div>
			</button>

			{menu}
		</>
	)
}
