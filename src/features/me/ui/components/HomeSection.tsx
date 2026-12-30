'use client'

import { Icon } from '@iconify/react'
import Link from 'next/link'
import { Card } from '@/components/app-ui/card'

export function HomeSection({
	title,
	actionHref,
	actionLabel,
	children,
}: {
	title: string
	actionHref?: string
	actionLabel?: string
	children: React.ReactNode
}) {
	return (
		<section className="flex flex-col gap-3">
			<div className="flex items-center justify-between gap-4">
				<h2 className="text-[0.8125rem] font-semibold text-white">
					{title}
				</h2>
				{actionHref && actionLabel && (
					<Link
						className="text-muted-foreground smooth inline-flex items-center gap-1 text-[0.6875rem] font-semibold tracking-[0.12em] uppercase hover:text-white"
						href={actionHref}
					>
						{actionLabel}
						<Icon
							className="text-[0.75rem]"
							icon="lucide:arrow-up-right"
						/>
					</Link>
				)}
			</div>
			<Card.Root className="flex flex-col gap-4 p-5 sm:p-7">
				{children}
			</Card.Root>
		</section>
	)
}
