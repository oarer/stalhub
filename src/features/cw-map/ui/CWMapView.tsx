'use client'

import dynamic from 'next/dynamic'
import { useTranslations } from 'next-intl'

const CWMapEditor = dynamic(() => import('./CWMapEditor'), {
	ssr: false,
	loading: () => {
		const t = useTranslations()
		return (
			<div className="text-foreground flex h-[70vh] items-center justify-center">
				{t('cwMap.loading')}
			</div>
		)
	},
})

export default function CWMapView() {
	return (
		<div className="flex h-[calc(100dvh-4rem)] min-w-0 flex-col lg:h-[calc(100dvh-5rem)]">
			<CWMapEditor />
		</div>
	)
}
