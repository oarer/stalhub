'use client'

import { Icon } from '@iconify/react'
import { useSuspenseQuery } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { Card } from '@/components/app-ui/card'
import { PageHeader } from '@/components/app-ui/page-header'
import { Skeleton } from '@/components/ui'
import { clanQueries } from '@/entities/clan'
import { EventCard } from './components/grenades/EventCard'

export default function ClanGrenadesView() {
	const { data: profile } = useSuspenseQuery(clanQueries.getMe())
	const clanId = profile?.clan?.id
	if (!clanId) return null

	return <ClanGrenadesContent clanId={clanId} />
}

function ClanGrenadesContent({ clanId }: { clanId: string }) {
	const t = useTranslations()
	const { data: stages, isLoading } = useSuspenseQuery(
		clanQueries.getGrenadeStages(clanId)
	)

	const events = stages?.events ?? []

	return (
		<div className="flex min-w-0 flex-col gap-7">
			<PageHeader
				crumbs={[
					{ label: t('me.nav.home'), href: '/me' },
					{ label: t('me.nav.clan'), href: '/me/clan' },
					{ label: t('me.nav.grenades') },
				]}
				title={t('clan.grenades.shortTitle')}
			/>

			{isLoading ? (
				<div className="flex flex-col gap-2">
					{[...Array(5)].map((_, i) => (
						<Skeleton className="h-12 w-full" key={i} />
					))}
				</div>
			) : (
				<div className="flex flex-col gap-4">
					{events.length === 0 ? (
						<Card.Root className="flex flex-col items-center gap-2 py-8 text-center">
							<Icon
								className="text-muted-foreground text-4xl"
								icon="lucide:bomb"
							/>
							<h3 className="text-[0.8125rem] text-white">
								{t('clan.grenades.emptyTitle')}
							</h3>
							<p className="text-muted-foreground font-mono text-[0.625rem] leading-relaxed">
								{t('clan.grenades.emptyDesc')}
							</p>
						</Card.Root>
					) : (
						events.map((event) => (
							<EventCard
								event={event}
								key={`${event.event_type}-${event.raid_date}`}
							/>
						))
					)}
				</div>
			)}
		</div>
	)
}
