'use client'

import { Icon } from '@iconify/react'
import NextLink from 'next/link'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useTheme } from 'next-themes'
import { type ReactNode, useEffect, useState } from 'react'
import { DOCK_OPTIONS } from '@/components/dashboard/config'
import { useDashboardSettings } from '@/components/dashboard/settings-context'
import {
	Card,
	Dropdown,
	DropdownContent,
	DropdownItem,
	DropdownTrigger,
	Switch,
} from '@/components/ui'
import { type TextSize, useUiSettings } from '@/components/ui-settings'
import { themes } from '@/constants/themes.const'
import { getLocale } from '@/lib/getLocale'
import { cn } from '@/shared/lib/cn'
import { useSettingsStore } from '@/stores/useSettings.store'
import { useWinterStore } from '@/stores/useWinter.store'
import ThemeGrid from '@/widgets/nav/components/theme/ThemeGrid'

const LOCALES = [
	{ code: 'ru', title: 'Русский', iconName: 'twemoji:flag-russia' },
	{ code: 'en', title: 'English', iconName: 'twemoji:flag-united-kingdom' },
	{ code: 'es', title: 'Español', iconName: 'twemoji:flag-spain' },
	{ code: 'fr', title: 'Français', iconName: 'twemoji:flag-france' },
	{ code: 'ko', title: '한국어', iconName: 'twemoji:flag-south-korea' },
]

const TEXT_SIZES: { value: TextSize; label: string; description: string }[] = [
	{ value: 'sm', label: 'S', description: 'Маленький текст' },
	{ value: 'md', label: 'M', description: 'Обычный текст' },
	{ value: 'lg', label: 'L', description: 'Крупный текст' },
	{ value: 'xl', label: 'XL', description: 'Очень крупный текст' },
]

function SettingsCategory({
	title,
	children,
}: {
	title: string
	children: ReactNode
}) {
	return (
		<div className="flex flex-col gap-3">
			<h2 className="text-muted-foreground text-[0.6875rem] font-semibold tracking-[0.18em] uppercase">
				{title}
			</h2>
			<Card.Root className="overflow-hidden p-0">{children}</Card.Root>
		</div>
	)
}

function SettingsSection({
	title,
	description,
	children,
	className,
}: {
	title: string
	description: string
	children: ReactNode
	className?: string
}) {
	return (
		<section
			className={cn(
				'grid gap-6 px-5 py-7 sm:px-7 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10',
				className
			)}
		>
			<div className="flex flex-col gap-2">
				<h2 className="text-foreground text-[0.8125rem]">
					{title}
				</h2>
				<p className="text-muted-foreground max-w-52 font-mono text-[0.6875rem] leading-relaxed">
					{description}
				</p>
			</div>
			<div className="min-w-0">{children}</div>
		</section>
	)
}

function SettingsRow({
	icon,
	title,
	description,
	children,
	wide,
}: {
	icon: string
	title: string
	description?: string
	children?: ReactNode
	wide?: boolean
}) {
	return (
		<div className="border-border/60 flex flex-col gap-3 border-b py-4 first:pt-0 last:border-b-0 last:pb-0 sm:flex-row sm:items-center sm:gap-4">
			<div className="flex min-w-0 flex-1 items-start gap-3.5">
				<span className="border-border/70 text-muted-foreground bg-foreground/2 flex size-10 shrink-0 items-center justify-center rounded-xl border">
					<Icon className="text-base" icon={icon} />
				</span>
				<div className="flex min-w-0 flex-col gap-1">
					<span className="text-foreground/90 text-[0.75rem]">
						{title}
					</span>
					{description ? (
						<span className="text-muted-foreground font-mono text-[0.625rem] leading-relaxed">
							{description}
						</span>
					) : null}
				</div>
			</div>
			{children ? (
				<div
					className={cn(
						'flex items-center gap-2 sm:justify-end',
						wide ? 'w-full min-w-0 sm:w-3/5' : 'shrink-0'
					)}
				>
					{children}
				</div>
			) : null}
		</div>
	)
}

function InterfaceSettings() {
	const { settings, setTextSize, setReadability, reset } = useUiSettings()

	return (
		<SettingsSection
			description="Настройте отображение интерфейса на этом устройстве."
			title="Отображение"
		>
			<div className="flex flex-col">
				<SettingsRow
					description="Выберите удобный размер текста для всего интерфейса."
					icon="lucide:type"
					title="Размер текста"
				>
					<div
						aria-label="Размер текста"
						className="border-border/70 bg-foreground/2 flex gap-1 rounded-xl border p-1"
						role="group"
					>
						{TEXT_SIZES.map((option) => (
							<button
								aria-label={option.description}
								aria-pressed={
									settings.textSize === option.value
								}
								className={cn(
									'smooth flex min-w-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-[0.6875rem]',
									settings.textSize === option.value
										? 'bg-accent text-accent-foreground shadow-sm'
										: 'text-muted-foreground hover:text-foreground'
								)}
								key={option.value}
								onClick={() => setTextSize(option.value)}
								title={option.description}
								type="button"
							>
								{option.label}
							</button>
						))}
					</div>
				</SettingsRow>
				<SettingsRow
					description="Делает текст жирнее, сохраняя заголовки выразительнее."
					icon="lucide:glasses"
					title="Повышенная читаемость"
				>
					<Switch
						aria-label="Повышенная читаемость"
						checked={settings.readability}
						onCheckedChange={setReadability}
					/>
				</SettingsRow>
				<div className="border-border/60 flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
					<p className="text-muted-foreground font-mono text-[0.625rem]">
						Настройки сохраняются в этом браузере и применяются ко
						всему сайту.
					</p>
					<button
						className="text-muted-foreground hover:text-foreground shrink-0 cursor-pointer text-[0.625rem] underline underline-offset-2"
						onClick={reset}
						type="button"
					>
						Сбросить
					</button>
				</div>
			</div>
		</SettingsSection>
	)
}

function NavigationSettings() {
	const { layout, setDock } = useDashboardSettings()

	return (
		<SettingsSection
			description="Выберите, с какой стороны закрепить сайдбар."
			title="Сайдбар"
		>
			<div className="flex flex-col">
				<SettingsRow
					description="Ширину панели можно менять, перетаскивая её край."
					icon="lucide:panel-left"
					title="Расположение панели"
				>
					<div
						aria-label="Расположение панели"
						className="border-border/70 bg-foreground/2 flex flex-wrap gap-1 rounded-xl border p-1"
						role="group"
					>
						{DOCK_OPTIONS.map((option) => {
							const selected = layout.dock === option.dock

							return (
								<button
									aria-pressed={selected}
									className={cn(
										'smooth flex cursor-pointer items-center gap-2 rounded-lg px-3 py-1.5 text-[0.6875rem]',
										selected
											? 'bg-accent text-accent-foreground shadow-sm'
											: 'text-muted-foreground hover:text-foreground'
									)}
									key={option.dock}
									onClick={() => setDock(option.dock)}
									type="button"
								>
									<Icon
										className="text-sm"
										icon={option.icon}
									/>
									<span>{option.label}</span>
								</button>
							)
						})}
					</div>
				</SettingsRow>
			</div>
		</SettingsSection>
	)
}

function MiniThemePreview({ dark }: { dark?: boolean }) {
	const background = dark ? '#101217' : '#f4f5f8'
	const foreground = dark ? '#f1f3f5' : '#14161a'
	const card = dark ? '#1b1e26' : '#ffffff'
	const primary = dark ? '#8ccfff' : '#2563eb'
	const accent = dark ? '#2b303c' : '#dce4f0'

	return (
		<div
			className="flex min-w-0 flex-1 flex-col gap-2 p-2.5"
			style={{ backgroundColor: background }}
		>
			<div className="flex items-center gap-1.5">
				<span
					className="size-2 rounded-full"
					style={{ backgroundColor: primary }}
				/>
				<span
					className="h-1 w-7 rounded-full"
					style={{ backgroundColor: foreground, opacity: 0.75 }}
				/>
			</div>
			<div
				className="mt-auto flex flex-col gap-1.5 rounded-lg p-2"
				style={{ backgroundColor: card }}
			>
				<span
					className="h-1 w-3/4 rounded-full"
					style={{ backgroundColor: foreground, opacity: 0.22 }}
				/>
				<span
					className="h-1 w-1/2 rounded-full"
					style={{ backgroundColor: foreground, opacity: 0.14 }}
				/>
				<div className="mt-0.5 flex items-center gap-1">
					<span
						className="h-2.5 w-8 rounded-md"
						style={{ backgroundColor: primary }}
					/>
					<span
						className="size-2.5 rounded-md"
						style={{ backgroundColor: accent }}
					/>
				</div>
			</div>
		</div>
	)
}

function BaseThemePreview({ name }: { name: string }) {
	if (name === 'system') {
		return (
			<div className="grid h-24 grid-cols-2 overflow-hidden rounded-xl border border-black/10 dark:border-white/10">
				<MiniThemePreview dark />
				<MiniThemePreview />
			</div>
		)
	}

	return (
		<div className="flex h-24 overflow-hidden rounded-xl border border-black/10 dark:border-white/10">
			<MiniThemePreview dark={name === 'dark'} />
		</div>
	)
}

function ThemeSettings() {
	const t = useTranslations()
	const { theme, setTheme } = useTheme()
	const [mounted, setMounted] = useState(false)

	useEffect(() => {
		setMounted(true)
	}, [])

	return (
		<SettingsSection
			className="border-border/60 border-t"
			description="Выберите базовую тему или добавьте собственную цветовую схему."
			title="Тема"
		>
			<div className="flex flex-col">
				<SettingsRow
					description="Системная тема подстраивается под настройки устройства."
					icon="lucide:palette"
					title="Базовая тема"
					wide
				>
					<div
						aria-label="Базовая тема"
						className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3"
						role="group"
					>
						{themes.map((option) => {
							const selected = mounted && theme === option.name

							return (
								<button
									aria-pressed={selected}
									className={cn(
										'smooth flex cursor-pointer flex-col gap-2.5 rounded-2xl border p-2.5 text-left duration-500',
										selected
											? 'border-primary/70 bg-primary/8 shadow-[0_0_0_1px_rgba(140,207,255,0.12)]'
											: 'border-border/70 bg-foreground/2 hover:border-border hover:bg-foreground/5'
									)}
									key={option.name}
									onClick={() => setTheme(option.name)}
									type="button"
								>
									<BaseThemePreview name={option.name} />
									<div className="flex min-w-0 items-center gap-2 px-0.5 pb-0.5">
										<Icon
											className={cn(
												'smooth shrink-0 text-sm',
												selected
													? 'text-primary'
													: 'text-muted-foreground'
											)}
											icon={option.iconName}
										/>
										<span
											className={cn(
												'smooth min-w-0 flex-1 truncate text-[0.75rem] font-medium',
												selected
													? 'text-foreground'
													: 'text-foreground/80'
											)}
										>
											{t(option.title)}
										</span>
										<span
											aria-hidden="true"
											className={cn(
												'smooth flex size-4 shrink-0 items-center justify-center rounded-full border',
												selected
													? 'border-primary bg-primary text-primary-foreground'
													: 'border-border/70 text-transparent'
											)}
										>
											<Icon
												className="text-[10px]"
												icon="lucide:check"
											/>
										</span>
									</div>
								</button>
							)
						})}
					</div>
				</SettingsRow>
				<SettingsRow
					description="Загрузите тему по ссылке tweakcn.com или вставьте JSON."
					icon="lucide:brush"
					title="Кастомные темы"
					wide
				>
					<div className="w-full min-w-0">
						<ThemeGrid />
					</div>
				</SettingsRow>
			</div>
		</SettingsSection>
	)
}

function LanguageSettings() {
	const [currentLocale, setCurrentLocale] = useState<string>('ru')
	const router = useRouter()
	const currentLocaleConfig =
		LOCALES.find((locale) => locale.code === currentLocale) ?? LOCALES[0]

	useEffect(() => {
		setCurrentLocale(getLocale())
	}, [])

	const handleLocaleChange = (newLocale: string) => {
		document.cookie = `lang=${newLocale}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax`
		setCurrentLocale(newLocale)
		router.refresh()
	}

	return (
		<SettingsSection
			description="Выберите язык интерфейса сайта."
			title="Язык"
		>
			<div className="flex flex-col">
				<SettingsRow
					description="Изменение языка применится ко всему сайту."
					icon="lucide:languages"
					title="Язык интерфейса"
				>
					<Dropdown.Root className="w-full min-w-52">
						<DropdownTrigger
							aria-label="Язык интерфейса"
							className="border-border/70 smooth text-foreground/90 hover:border-border hover:bg-foreground/5 w-full justify-between gap-3 rounded-xl border bg-transparent px-3 py-2.5 text-[0.75rem]"
						>
							<span className="flex min-w-0 items-center gap-2">
								<Icon
									className="shrink-0 text-lg"
									icon={currentLocaleConfig.iconName}
								/>
								<span className="truncate">
									{currentLocaleConfig.title}
								</span>
							</span>
							<Icon
								className="text-muted-foreground size-3.5 shrink-0"
								icon="lucide:chevrons-up-down"
							/>
						</DropdownTrigger>
						<DropdownContent className="w-(--dropdown-anchor-width)">
							{LOCALES.map((locale) => (
								<DropdownItem
									icon={
										<Icon
											className="text-lg"
											icon={locale.iconName}
										/>
									}
									key={locale.code}
									onClick={() =>
										handleLocaleChange(locale.code)
									}
									selected={currentLocale === locale.code}
								>
									{locale.title}
								</DropdownItem>
							))}
						</DropdownContent>
					</Dropdown.Root>
				</SettingsRow>
			</div>
		</SettingsSection>
	)
}

function FeaturesSettings() {
	const { showUno, setShowUno } = useSettingsStore()
	const { paused, setPaused } = useWinterStore()

	return (
		<SettingsSection
			description="Включите или отключите дополнительные возможности сайта."
			title="Возможности"
		>
			<div className="flex flex-col">
				<SettingsRow
					description="Показывать UNO-предметы в списках и поиске."
					icon="lucide:radar"
					title="UNO предметы"
				>
					<Switch
						aria-label="UNO предметы"
						checked={showUno}
						onCheckedChange={setShowUno}
					/>
				</SettingsRow>
				<SettingsRow
					description="Гирлянда и снегопад. Движение останавливается само через несколько минут."
					icon="lucide:snowflake"
					title="Зимние эффекты"
				>
					<Switch
						aria-label="Зимние эффекты"
						checked={!paused}
						onCheckedChange={(enabled) => setPaused(!enabled)}
					/>
				</SettingsRow>
			</div>
		</SettingsSection>
	)
}

export default function SettingsPage() {
	return (
		<div className="flex min-w-0 flex-col gap-7">
			<div className="flex items-end justify-between gap-4">
				<div className="flex min-w-0 flex-col gap-3">
					<nav
						aria-label="Хлебные крошки"
						className="text-muted-foreground flex items-center gap-2 text-[0.5625rem] font-semibold tracking-[0.18em] uppercase"
					>
						<NextLink
							className="smooth hover:text-foreground/70"
							href="/"
						>
							stalhub
						</NextLink>
						<Icon
							className="text-[0.625rem]"
							icon="lucide:chevron-right"
						/>
						<span className="text-foreground/70">настройки</span>
					</nav>
					<h1 className="text-foreground text-[1.75rem] leading-tight font-semibold">
						Настройки
					</h1>
				</div>
			</div>
			<div className="flex flex-col gap-7">
				<SettingsCategory title="Интерфейс">
					<InterfaceSettings />
					<ThemeSettings />
					<LanguageSettings />
				</SettingsCategory>
				<SettingsCategory title="Навигация">
					<NavigationSettings />
				</SettingsCategory>
				<SettingsCategory title="Дополнительно">
					<FeaturesSettings />
				</SettingsCategory>
			</div>
		</div>
	)
}
