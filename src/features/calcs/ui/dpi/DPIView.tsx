'use client'

import { useTranslations } from 'next-intl'
import { useMemo, useState } from 'react'
import { mtsExtended } from '@/app/fonts'
import { DPIForm } from './components/DPIForm'
import { convertSens } from './utils/conversion'
import { games } from './utils/dpi.const'

export function DPIView() {
	const t = useTranslations()

	const [sens, setSens] = useState(1)
	const [fromGame, setFromGame] = useState('cs-2')
	const [toGame, setToGame] = useState('stalzone')

	const result = useMemo(() => {
		const from = games.find((g) => g.slug === fromGame)
		const to = games.find((g) => g.slug === toGame)
		if (!from || !to) return null
		return convertSens(sens, from, to)
	}, [sens, fromGame, toGame])

	return (
		<div className="flex min-w-0 flex-col gap-7">
			<div className="flex flex-col gap-2">
				<h1
					className={`${mtsExtended.className} text-[28px] leading-none`}
				>
					{t('dpi.title')}
				</h1>
				<p className="text-muted-foreground text-sm">
					{t('dpi.sub_title')}
				</p>
			</div>

			<DPIForm
				fromGame={fromGame}
				onFromGameChange={setFromGame}
				onSensChange={setSens}
				onToGameChange={setToGame}
				result={result || 0}
				sens={sens}
				toGame={toGame}
			/>
		</div>
	)
}
