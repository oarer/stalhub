'use client'

import { useTranslations } from 'next-intl'
import type { ReactNode } from 'react'
import {
	Input as UiInput,
	type InputProps as UiInputProps,
} from '@/components/ui'
import { cn } from '@/shared/lib/cn'

export interface InputProps extends UiInputProps {
	containerClass?: string
	showStepper?: boolean
	label?: ReactNode
}

export function Input({
	containerClass,
	showStepper: _showStepper,
	label,
	className,
	...props
}: InputProps) {
	const t = useTranslations() as unknown as ((key: string) => string) & {
		has?: (key: string) => boolean
	}

	let translatedLabel = label
	if (typeof label === 'string') {
		try {
			translatedLabel = t.has
				? t.has(label)
					? t(label)
					: label
				: t(label)
		} catch {
			translatedLabel = label
		}
	}

	return (
		<div className={cn(containerClass)}>
			<UiInput className={className} label={translatedLabel} {...props} />
		</div>
	)
}

export default Input
