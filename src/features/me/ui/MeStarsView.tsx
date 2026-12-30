'use client'

import { Icon } from '@iconify/react'
import { useSuspenseQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { Card } from '@/components/app-ui/card'
import { PageHeader } from '@/components/app-ui/page-header'
import { userQueries } from '@/entities/user'
import { formatDate } from '@/lib/date'

export default function MeStarsView() {
	const t = useTranslations()
	const { data: stars } = useSuspenseQuery(userQueries.getStars({ take: 50 }))

	return (
		<div className="flex min-w-0 flex-col gap-7">
			<PageHeader
				crumbs={[
					{ label: t('me.nav.home'), href: '/me' },
					{ label: t('me.nav.stars') },
				]}
				title={t('me.stars.title')}
			/>

			{stars?.data.length === 0 ? (
				<Card.Root>
					<Card.Content className="flex items-center justify-center py-12">
						<p className="text-muted-foreground font-mono text-[0.6875rem]">
							{t('me.stars.empty')}
						</p>
					</Card.Content>
				</Card.Root>
			) : (
				<Card.Root className="overflow-hidden">
					{stars?.data.map((item) => (
						<Link
							className="flex items-center gap-3 border-b border-white/6 px-5 py-4 transition-colors last:border-b-0 hover:bg-white/2 sm:px-7"
							href={
								item.type === 'build'
									? `/builds/${item.id}`
									: item.type === 'art'
										? `/arts/${item.id}`
										: `/articles/${item.id}`
							}
							key={item.type + item.id}
						>
							<span
								className={`border-border/70 flex size-10 shrink-0 items-center justify-center rounded-xl border bg-white/2 ${
									item.type === 'build'
										? 'text-purple-400'
										: item.type === 'art'
											? 'text-pink-400'
											: 'text-primary'
								}`}
							>
								<Icon
									className="size-4"
									icon={
										item.type === 'build'
											? 'lucide:box'
											: item.type === 'art'
												? 'lucide:image'
												: 'lucide:book-open'
									}
								/>
							</span>
							<div className="min-w-0 flex-1">
								<p className="truncate text-[0.8125rem] font-semibold text-white">
									{item.title}
								</p>
								<p className="text-muted-foreground mt-1 font-mono text-[0.625rem]">
									{item.type === 'build'
										? t('me.stars.build')
										: item.type === 'art'
											? t('me.stars.art')
											: t('me.stars.article')}{' '}
									· {formatDate(item.created_at, 'date')}
								</p>
							</div>
							<Icon
								className="text-warning size-4 shrink-0"
								icon="lucide:star"
							/>
						</Link>
					))}
				</Card.Root>
			)}
		</div>
	)
}
