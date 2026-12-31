'use client'

import { Icon } from '@iconify/react'
import { useCustomTheme } from '@/hooks/useCustomTheme'
import { cn } from '@/shared/lib/cn'
import type { TweakcnTheme } from '@/themes/type'
import AddThemeModal from './AddThemeModal'

function ThemePreview({ theme }: { theme: TweakcnTheme }) {
	const light = theme.cssVars.light
	const dark = theme.cssVars.dark
	const background = dark.background || light.background
	const foreground = dark.foreground || light.foreground
	const card = dark.card || dark.muted || background
	const primary = dark.primary || light.primary
	const accent = dark.accent || dark.secondary || light.accent

	return (
		<div
			className="flex h-24 flex-col gap-2 overflow-hidden rounded-xl border border-black/10 p-2.5 dark:border-white/10"
			style={{ backgroundColor: background, color: foreground }}
		>
			<div className="flex items-center gap-1.5">
				<span
					className="size-2.5 rounded-full"
					style={{ backgroundColor: primary }}
				/>
				<span
					className="h-1.5 w-12 rounded-full"
					style={{ backgroundColor: foreground, opacity: 0.85 }}
				/>
				<span
					className="ml-auto h-1 w-6 rounded-full"
					style={{ backgroundColor: foreground, opacity: 0.25 }}
				/>
			</div>
			<div className="mt-auto flex gap-2">
				<div
					className="flex flex-1 flex-col gap-1.5 rounded-lg p-2"
					style={{ backgroundColor: card }}
				>
					<span
						className="h-1 w-3/4 rounded-full"
						style={{ backgroundColor: foreground, opacity: 0.45 }}
					/>
					<span
						className="h-1 w-1/2 rounded-full"
						style={{ backgroundColor: foreground, opacity: 0.2 }}
					/>
					<div className="mt-1 flex items-center gap-1">
						<span
							className="h-3 w-10 rounded-md"
							style={{ backgroundColor: primary }}
						/>
						<span
							className="size-3 rounded-md"
							style={{ backgroundColor: accent, opacity: 0.8 }}
						/>
					</div>
				</div>
				<div
					className="flex w-9 flex-col items-center gap-1.5 rounded-lg p-2"
					style={{ backgroundColor: card }}
				>
					<span
						className="size-4 rounded-full"
						style={{ backgroundColor: accent }}
					/>
					<span
						className="h-1 w-full rounded-full"
						style={{ backgroundColor: foreground, opacity: 0.25 }}
					/>
				</div>
			</div>
		</div>
	)
}

interface ThemeGridProps {
	onThemeChanged?: () => void
}

export default function ThemeGrid({ onThemeChanged }: ThemeGridProps) {
	const { store, setActiveTheme, removeTheme } = useCustomTheme()
	const themeList = Object.values(store.themes)

	const handleSelect = (name: string) => {
		setActiveTheme(name === store.active ? null : name)
		onThemeChanged?.()
	}

	const handleDelete = (event: React.MouseEvent, name: string) => {
		event.stopPropagation()
		removeTheme(name)
		onThemeChanged?.()
	}

	return (
		<div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
			{themeList.map((theme) => {
				const selected = store.active === theme.name

				return (
					<div
						className={cn(
							'group relative overflow-hidden rounded-2xl border transition-colors',
							selected
								? 'border-primary/70 bg-primary/8 shadow-[0_0_0_1px_rgba(140,207,255,0.12)]'
								: 'border-border/70 bg-foreground/2 hover:border-border hover:bg-foreground/5'
						)}
						key={theme.name}
					>
						<button
							aria-pressed={selected}
							className="flex w-full cursor-pointer flex-col gap-2.5 p-2.5 text-left"
							onClick={() => handleSelect(theme.name)}
							type="button"
						>
							<ThemePreview theme={theme} />
							<div className="flex min-w-0 items-center gap-2 px-0.5 pb-0.5">
								<p
									className={cn(
										'min-w-0 flex-1 truncate text-[0.75rem] font-medium',
										selected
											? 'text-foreground'
											: 'text-foreground/80'
									)}
								>
									{theme.name}
								</p>
								<span
									aria-hidden="true"
									className={cn(
										'flex size-4 shrink-0 items-center justify-center rounded-full border',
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
						<button
							aria-label={`Удалить тему ${theme.name}`}
							className="smooth text-muted-foreground hover:bg-destructive hover:text-destructive-foreground focus-visible:bg-destructive focus-visible:text-destructive-foreground absolute top-3.5 right-3.5 flex size-6 cursor-pointer items-center justify-center rounded-lg bg-black/35 opacity-0 backdrop-blur-sm group-focus-within:opacity-100 group-hover:opacity-100"
							onClick={(event) =>
								handleDelete(event, theme.name)
							}
							title="Удалить тему"
							type="button"
						>
							<Icon className="text-xs" icon="lucide:x" />
						</button>
					</div>
				)
			})}
			<AddThemeModal onAdded={onThemeChanged} />
		</div>
	)
}
