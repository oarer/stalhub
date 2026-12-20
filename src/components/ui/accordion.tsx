'use client'

import { Icon } from '@iconify/react'
import { type ReactNode, useCallback, useState } from 'react'
import { cn } from '@/shared/lib/cn'
import { Divider } from './divider'

export type AccordionVariant =
	| 'default'
	| 'ghost'
	| 'warning'
	| 'danger'
	| 'success'
export type AccordionSize = 'sm' | 'md' | 'lg'

const variants: Record<AccordionVariant, string> = {
	default: 'border-border bg-card',
	ghost: 'border-transparent bg-transparent',
	warning: 'border-warning/40 bg-warning/10',
	danger: 'border-destructive/40 bg-destructive/10',
	success: 'border-success/40 bg-success/10',
}

const sizes: Record<AccordionSize, string> = {
	sm: 'px-2 py-1 text-sm',
	md: 'px-4 py-3 text-base',
	lg: 'px-6 py-4 text-lg',
}

const indicatorSizes: Record<AccordionSize, string> = {
	sm: 'size-4',
	md: 'size-5',
	lg: 'size-6',
}

export interface AccordionItem {
	key: string
	title: string
	content: ReactNode
	disabled?: boolean
	icon?: string
}

export interface AccordionProps {
	items: AccordionItem[]
	variant?: AccordionVariant
	selectionMode?: 'single' | 'multiple'
	defaultExpandedKeys?: string[]
	className?: string
	titleClass?: string
	accordionClass?: string
	size?: AccordionSize
	disableEntranceAnimation?: boolean
	onSelectionChange?: (keys: string[]) => void
}

export function Accordion({
	items,
	variant = 'default',
	size = 'md',
	selectionMode = 'single',
	defaultExpandedKeys = [],
	className,
	titleClass,
	accordionClass,
	disableEntranceAnimation: _disableEntranceAnimation,
	onSelectionChange,
}: AccordionProps) {
	const [expandedKeys, setExpandedKeys] =
		useState<string[]>(defaultExpandedKeys)

	const toggle = useCallback(
		(key: string) => {
			setExpandedKeys((prev) => {
				let next: string[]
				if (selectionMode === 'single') {
					next = prev.includes(key) ? [] : [key]
				} else {
					next = prev.includes(key)
						? prev.filter((expanded) => expanded !== key)
						: [...prev, key]
				}
				onSelectionChange?.(next)
				return next
			})
		},
		[selectionMode, onSelectionChange]
	)

	return (
		<div className={cn('flex flex-col gap-2', className)}>
			{items.map((item) => {
				const expanded = expandedKeys.includes(item.key)
				const triggerId = `accordion-trigger-${item.key}`
				const contentId = `accordion-content-${item.key}`

				return (
					<div
						className={cn(
							'w-full overflow-hidden rounded-2xl border transition-colors duration-200',
							variants[variant],
							item.disabled && 'cursor-not-allowed opacity-50',
							accordionClass
						)}
						key={item.key}
					>
						<button
							aria-controls={contentId}
							aria-expanded={expanded}
							className="flex w-full cursor-pointer items-center justify-between gap-3"
							disabled={item.disabled}
							id={triggerId}
							onClick={() => toggle(item.key)}
							type="button"
						>
							<div
								className={cn(
									'flex items-center gap-3',
									sizes[size],
									titleClass
								)}
							>
								{item.icon ? (
									<Icon
										className="text-foreground text-lg"
										icon={item.icon}
									/>
								) : null}
								<span className="text-foreground font-[Unbounded] text-xs">
									{item.title}
								</span>
							</div>
							<Icon
								className={cn(
									'text-muted-foreground mr-3 shrink-0 transition-transform duration-300',
									indicatorSizes[size],
									expanded && 'rotate-180'
								)}
								icon="lucide:chevron-down"
							/>
						</button>
						<div
							className={cn(
								'grid transition-[grid-template-rows] duration-300 ease-out',
								expanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
							)}
							id={contentId}
							role="region"
						>
							<div className="overflow-hidden">
								<Divider />
								<div className="text-muted-foreground flex flex-col gap-2 p-4 text-xs font-light">
									{item.content}
								</div>
							</div>
						</div>
					</div>
				)
			})}
		</div>
	)
}
