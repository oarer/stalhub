import { Icon } from '@iconify/react'
import NextLink from 'next/link'
import type { ReactNode } from 'react'

export interface PageHeaderCrumb {
	label: string
	href?: string
}

export function PageHeader({
	title,
	crumbs,
	actions,
	description,
}: {
	title: string
	crumbs?: PageHeaderCrumb[]
	actions?: ReactNode
	description?: string
}) {
	return (
		<div className="flex flex-wrap items-end justify-between gap-4">
			<div className="flex min-w-0 flex-col gap-3">
				<nav
					aria-label="Breadcrumb"
					className="text-muted-foreground flex items-center gap-2 text-[0.5625rem] font-semibold tracking-[0.18em] uppercase"
				>
					<NextLink className="smooth hover:text-white/70" href="/">
						stalhub
					</NextLink>
					{(crumbs ?? [{ label: title }]).map((crumb) => (
						<span
							className="flex items-center gap-2"
							key={`${crumb.href ?? 'current'}-${crumb.label}`}
						>
							<Icon
								className="text-[0.625rem]"
								icon="lucide:chevron-right"
							/>
							{crumb.href ? (
								<NextLink
									className="smooth hover:text-white/70"
									href={crumb.href}
								>
									{crumb.label}
								</NextLink>
							) : (
								<span className="text-white/70">
									{crumb.label}
								</span>
							)}
						</span>
					))}
				</nav>
				<h1 className="text-[1.75rem] leading-tight font-semibold text-white">
					{title}
				</h1>
				{description ? (
					<p className="text-muted-foreground max-w-2xl font-mono text-[0.6875rem] leading-relaxed">
						{description}
					</p>
				) : null}
			</div>
			{actions ? (
				<div className="flex shrink-0 items-center gap-2">
					{actions}
				</div>
			) : null}
		</div>
	)
}
