import type { ReactNode } from 'react'

export type { AccordionItem } from '@/components/ui'

export interface AccordionProps {
	items: import('@/components/ui').AccordionItem[]
	variant?: import('@/components/ui').AccordionVariant
	selectionMode?: 'single' | 'multiple'
	defaultExpandedKeys?: string[]
	className?: string
	titleClass?: string
	accordionClass?: string
	size?: import('@/components/ui').AccordionSize
	disableEntranceAnimation?: boolean
	onSelectionChange?: (keys: string[]) => void
}

export type { ReactNode }
