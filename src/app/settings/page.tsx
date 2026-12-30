'use client'

import { Icon } from '@iconify/react'
import NextLink from 'next/link'
import type { ReactNode } from 'react'
import {
	DOCK_OPTIONS,
	useDashboardSettings,
} from '@/components/dashboard-sidebar'
import { Card } from '@/components/ui'
import { Switch } from '@/components/ui'
import { type TextSize, useUiSettings } from '@/components/ui-settings'
import { cn } from '@/shared/lib/cn'

const TEXT_SIZES: { value: TextSize; label: string; description: string }[] = [
	{ value: 'sm', label: 'S', description: 'Маленький текст' },
	{ value: 'md', label: 'M', description: 'Обычный текст' },
	{ value: 'lg', label: 'L', description: 'Крупный текст' },
	{ value: 'xl', label: 'XL', description: 'Очень крупный текст' },
]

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
				<h2 className="text-[0.8125rem] text-white">{title}</h2>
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
}: {
	icon: string
	title: string
	description?: string
	children?: ReactNode
}) {
	return (
		<div className="flex flex-col gap-3 border-b border-white/6 py-4 first:pt-0 last:border-b-0 last:pb-0 sm:flex-row sm:items-center sm:gap-4">
			<div className="flex min-w-0 flex-1 items-start gap-3.5">
				<span className="border-border/70 text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-xl border bg-white/2">
					<Icon className="text-base" icon={icon} />
				</span>
				<div className="flex min-w-0 flex-col gap-1">
					<span className="text-[0.75rem] text-white/90">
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
				<div className="flex shrink-0 items-center gap-2 sm:justify-end">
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
			title="Внешний вид"
		>
			<div className="flex flex-col">
				<SettingsRow
					description="Выберите удобный размер текста для всего интерфейса."
					icon="lucide:type"
					title="Размер текста"
				>
					<div
						aria-label="Размер текста"
						className="border-border/70 flex gap-1 rounded-xl border bg-white/2 p-1"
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
										? 'bg-accent text-white shadow-sm'
										: 'text-muted-foreground hover:text-white'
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
				<div className="flex flex-col gap-3 border-t border-white/6 pt-4 sm:flex-row sm:items-center sm:justify-between">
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
			className="border-border/60 border-t"
			description="Выберите, с какой стороны закрепить сайдбар."
			title="Навигация"
		>
			<div className="flex flex-col">
				<SettingsRow
					description="Ширину панели можно менять, перетаскивая её край."
					icon="lucide:panel-left"
					title="Расположение панели"
				>
					<div
						aria-label="Расположение панели"
						className="border-border/70 flex flex-wrap gap-1 rounded-xl border bg-white/2 p-1"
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
											? 'bg-accent text-white shadow-sm'
											: 'text-muted-foreground hover:text-white'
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
							className="smooth hover:text-white/70"
							href="/"
						>
							stalhub
						</NextLink>
						<Icon
							className="text-[0.625rem]"
							icon="lucide:chevron-right"
						/>
						<span className="text-white/70">настройки</span>
					</nav>
					<h1 className="text-[1.75rem] leading-tight font-semibold text-white">
						Настройки
					</h1>
				</div>
			</div>
			<Card.Root className="overflow-hidden p-0">
				<InterfaceSettings />
				<NavigationSettings />
			</Card.Root>
		</div>
	)
}
