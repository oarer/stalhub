'use client'

import { Icon } from '@iconify/react'
import { useState } from 'react'
import { Button } from './button'

export interface ShareButtonProps {
	url: string
	title?: string
	className?: string
}

export function ShareButton({ url, title, className }: ShareButtonProps) {
	const [copied, setCopied] = useState(false)

	const share = async () => {
		const resolvedUrl = new URL(url, window.location.origin).toString()
		if (navigator.share) {
			await navigator.share({ title, url: resolvedUrl })
			return
		}
		await navigator.clipboard.writeText(resolvedUrl)
		setCopied(true)
		setTimeout(() => setCopied(false), 2000)
	}

	return (
		<Button
			aria-label={copied ? 'Скопировано' : 'Поделиться'}
			className={className}
			onClick={() => void share()}
			size="icon"
			variant="secondary"
		>
			<Icon
				className={`absolute size-4 transition-all duration-200 ${
					copied
						? 'scale-50 rotate-45 opacity-0'
						: 'scale-100 rotate-0 opacity-100'
				}`}
				icon="lucide:share-2"
			/>
			<Icon
				className={`text-primary absolute size-4 transition-all duration-200 ${
					copied
						? 'scale-100 rotate-0 opacity-100'
						: 'scale-50 -rotate-45 opacity-0'
				}`}
				icon="lucide:check"
			/>
		</Button>
	)
}
