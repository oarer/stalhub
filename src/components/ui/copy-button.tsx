'use client'

import { Icon } from '@iconify/react'
import { type ButtonHTMLAttributes, useState } from 'react'
import { cn } from '@/shared/lib/cn'
import { Button, type ButtonSize, type ButtonVariant } from './button'

export interface CopyButtonProps
	extends ButtonHTMLAttributes<HTMLButtonElement> {
	text: string | number
	variant?: ButtonVariant
	size?: ButtonSize
}

export function CopyButton({
	text,
	className,
	variant = 'ghost',
	size = 'icon-sm',
	...props
}: CopyButtonProps) {
	const [copied, setCopied] = useState(false)

	const handleCopy = async () => {
		if (copied) return
		await navigator.clipboard.writeText(String(text))
		setCopied(true)
		setTimeout(() => setCopied(false), 2000)
	}

	return (
		<Button
			aria-label={copied ? 'Скопировано' : 'Скопировать'}
			className={cn('relative', className)}
			onClick={handleCopy}
			size={size}
			variant={variant}
			{...props}
		>
			<Icon
				className={cn(
					'size-4 transition-all duration-200',
					copied ? 'scale-50 opacity-0' : 'scale-100 opacity-100'
				)}
				icon="lucide:copy"
			/>
			<Icon
				className={cn(
					'size-4 transition-all duration-200',
					copied
						? 'text-success scale-100 opacity-100'
						: 'scale-50 opacity-0'
				)}
				icon="lucide:check"
			/>
		</Button>
	)
}
