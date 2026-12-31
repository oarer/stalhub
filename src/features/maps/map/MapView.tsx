'use client'

import dynamic from 'next/dynamic'
import { useTranslations } from 'next-intl'
import { WORLD_MAP } from '@/constants/map.const'

function Loading() {
	const t = useTranslations()
	return (
		<div className="relative flex min-w-0 flex-col gap-7 dark:text-white/70">
			<div className="mx-auto flex items-center gap-4">
				<p className="text-2xl">{t('map.loading')}</p>
			</div>
		</div>
	)
}

const MapTile = dynamic(() => import('./components/MapTile'), {
	ssr: false,
	loading: () => <Loading />,
})

export default function MapView() {
	return (
		<MapTile
			atlasMarkers={WORLD_MAP.atlasMarkers === true}
			fullMaxLevel={WORLD_MAP.image.maxZoom}
			imageHeight={WORLD_MAP.image.height}
			imageWidth={WORLD_MAP.image.width}
			mapName={WORLD_MAP.name}
			markersUrl={WORLD_MAP.markers}
			url={WORLD_MAP.url}
		/>
	)
}
