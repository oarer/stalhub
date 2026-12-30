'use client'

import dynamic from 'next/dynamic'
import { WORLD_MAP } from '@/constants/map.const'
import type { QuestMapData } from '@/entities/article'

const PreviewMap = dynamic(() => import('./QuestMarkerMap'), { ssr: false })

export function QuestMarkerPreview({
	data,
	className = '',
}: {
	data: QuestMapData | null
	className?: string
}) {
	if (!data) return null
	return (
		<div
			className={`border-border/70 h-80 overflow-hidden rounded-2xl border ${className}`}
		>
			<PreviewMap config={WORLD_MAP} markers={data.markers} />
		</div>
	)
}
