'use client'

import { Icon } from '@iconify/react'
import { useTheme } from 'next-themes'
import type { CSSProperties } from 'react'
import { Toaster as SonnerToaster, toast } from 'sonner'

export { toast }

const classNames = {
	toast: 'pointer-events-auto relative flex w-full items-center gap-3 rounded-2xl border border-border bg-card px-3 py-2 pr-10 font-mono shadow-2xl shadow-black/40 backdrop-blur-md',
	content: 'flex min-w-0 flex-1 flex-col gap-0.5',
	title: 'text-foreground min-w-0 font-mono text-[0.6875rem] leading-snug font-light wrap-break-word',
	description:
		'text-muted-foreground font-mono text-[0.625rem] leading-snug font-light',
	icon: 'flex size-4 shrink-0 items-center justify-center [&_svg]:size-4',
	closeButton:
		'absolute top-1/2 right-2 flex size-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none [&_svg]:size-3.5',
	loading: '[&_[data-icon]]:text-muted-foreground',
}

const icons = {
	success: <Icon icon="lucide:circle-check" />,
	error: <Icon icon="lucide:circle-x" />,
	info: <Icon icon="lucide:info" />,
	warning: <Icon icon="lucide:triangle-alert" />,
	loading: <Icon className="animate-spin" icon="lucide:loader-circle" />,
	close: <Icon icon="lucide:x" />,
}

export function Toaster() {
	const { resolvedTheme } = useTheme()
	return (
		<SonnerToaster
			closeButton
			gap={8}
			icons={icons}
			offset={16}
			position="bottom-right"
			style={{ '--width': '24rem' } as CSSProperties}
			theme={resolvedTheme === 'light' ? 'light' : 'dark'}
			toastOptions={{
				closeButtonAriaLabel: 'Закрыть уведомление',
				unstyled: true,
				classNames,
			}}
			visibleToasts={4}
		/>
	)
}
