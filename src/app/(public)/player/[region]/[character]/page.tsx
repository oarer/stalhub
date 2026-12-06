import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import type { AxiosError } from 'axios'
import type { Metadata } from 'next'
import { cache } from 'react'
import { playerQueries, playerService } from '@/entities/player'
import { PlayerNotFoundView } from '@/features/errors'
import { PlayerView } from '@/features/player'
import { dynamicAlternates } from '@/lib/seo'
import { getQueryClient } from '@/providers/QueryProvider'
import type { Regions } from '@/types/api.type'

function decodeCharacter(character: string): string {
	try {
		return decodeURIComponent(character)
	} catch {
		return character
	}
}

const getPlayer = cache(
	({ region, character }: { region: Regions; character: string }) =>
		playerService.get({ region, character })
)

export async function generateMetadata({
	params,
}: {
	params: Promise<{ region: string; character: string }>
}): Promise<Metadata> {
	const { region, character: rawCharacter } = await params
	const character = decodeCharacter(rawCharacter)
	const title = `${character} — статистика игрока · StalHub`
	const description = `Статистика игрока ${character} (${region.toUpperCase()}) в StalZone: клан, операции и прогресс.`
	try {
		await getPlayer({
			region: region as Regions,
			character,
		})
		return {
			title,
			description,
			alternates: dynamicAlternates(`/player/${region}/${character}`),
			openGraph: {
				title,
				description,
				url: `/player/${region}/${character}`,
				type: 'profile',
			},
		}
	} catch {
		return {
			title: 'Игрок не найден · StalHub',
			robots: { index: false, follow: true },
		}
	}
}

export default async function PlayerPage({
	params,
}: {
	params: Promise<{ region: string; character: string }>
}) {
	const { region, character: rawCharacter } = await params
	const character = decodeCharacter(rawCharacter)

	const queryClient = getQueryClient()
	const playerParams = { region: region as Regions, character }

	try {
		const data = await getPlayer(playerParams)
		queryClient.setQueryData(playerQueries.get(playerParams).queryKey, data)
	} catch (e) {
		const status = (e as AxiosError).response?.status
		if (status === 404) {
			return <PlayerNotFoundView />
		}
		throw e
	}

	return (
		<HydrationBoundary state={dehydrate(queryClient)}>
			<PlayerView character={character} region={region as Regions} />
		</HydrationBoundary>
	)
}
