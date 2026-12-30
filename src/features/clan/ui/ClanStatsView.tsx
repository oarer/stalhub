'use client'

import { useSuspenseQuery } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { PageHeader } from '@/components/app-ui/page-header'
import { Skeleton } from '@/components/ui'
import { clanQueries } from '@/entities/clan'
import ClanChartsView from './ClanChartsView'
import { ClanStatsBody } from './components/stats/ClanStatsBody'

export default function ClanStatsView() {
	const { data: profile } = useSuspenseQuery(clanQueries.getMe())
	const clanId = profile?.clan?.id
	if (!clanId) return null
	return <ClanStatsContent clanId={clanId} />
}

function ClanStatsContent({ clanId }: { clanId: string }) {
	const t = useTranslations()
	const { data: stats, isLoading } = useSuspenseQuery(
		clanQueries.getStats(clanId)
	)
	const { data: grenadeAllTime } = useSuspenseQuery(
		clanQueries.getGrenadeAllTime(clanId)
	)
	const { data: grenadeStages } = useSuspenseQuery(
		clanQueries.getGrenadeStages(clanId)
	)
	const { data: members } = useSuspenseQuery(clanQueries.getMembers(clanId))

	if (isLoading || !stats || !members || !grenadeAllTime || !grenadeStages) {
		return (
			<div className="flex min-w-0 flex-col gap-7">
				<PageHeader
					crumbs={[
						{ label: t('me.nav.home'), href: '/me' },
						{ label: t('me.nav.clan'), href: '/me/clan' },
						{ label: t('me.nav.stats') },
					]}
					title={t('clan.stats.title')}
				/>
				<div className="flex flex-col gap-2">
					<Skeleton className="h-24 w-full" />
					<Skeleton className="h-64 w-full" />
				</div>
			</div>
		)
	}

	return (
		<div className="flex min-w-0 flex-col gap-7">
			<PageHeader
				crumbs={[
					{ label: t('me.nav.home'), href: '/me' },
					{ label: t('me.nav.clan'), href: '/me/clan' },
					{ label: t('me.nav.stats') },
				]}
				title={t('clan.stats.title')}
			/>
			<div className="flex flex-col gap-4">
				<ClanStatsBody
					clanId={clanId}
					grenadeAllTime={grenadeAllTime}
					grenadeStages={grenadeStages}
					members={members}
					stats={stats}
				/>
				<ClanChartsView />
			</div>
		</div>
	)
}
