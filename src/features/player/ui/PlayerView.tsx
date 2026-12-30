'use client'

import { useSuspenseQuery } from '@tanstack/react-query'

import { playerQueries } from '@/entities/player'
import { Regions } from '@/types/api.type'
import ClanHistoryView from './components/ClanHistoryView'
import ClanView from './components/ClanView'
import HeroView from './components/hero/HeroView'
import OperationsSection from './components/OperationsSection'
import PlayerGearView from './components/PlayerGearView'
import PlayerSummary from './components/PlayerSummary'
import StatsView from './components/StatsView'

export default function PlayerView({
	region,
	character,
}: {
	region: Regions
	character: string
}) {
	const { data } = useSuspenseQuery(playerQueries.get({ region, character }))
	const isRu = String(region).toUpperCase() === Regions.RU

	return (
		<div className="flex min-w-0 flex-col gap-7">
			<HeroView data={data} region={region} />
			<PlayerSummary stats={data.stats} />
			{isRu && (
				<PlayerGearView character={character} initialData={data.gear} />
			)}
			{data.clan && <ClanView data={data.clan} />}
			<ClanHistoryView history={data.clan_history ?? []} />
			<StatsView data={data.stats} />
			<OperationsSection character={character} region={region} />
		</div>
	)
}
