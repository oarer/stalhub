'use client'

import { useTranslations } from 'next-intl'
import { useMemo, useState } from 'react'
import { mtsExtended } from '@/app/fonts'
import { RPUForm } from './components/RPUForm'
import { calculateRpu, formatRpu, rpuDefaults } from './utils/rpu'

export function RPUView() {
	const t = useTranslations()

	const [hours, setHours] = useState(rpuDefaults.hours)
	const [kd, setKd] = useState(rpuDefaults.kd)
	const [fi, setFi] = useState(rpuDefaults.fi)
	const [donate, setDonate] = useState(rpuDefaults.donate)

	const result = useMemo(
		() => formatRpu(calculateRpu({ hours, kd, fi, donate })),
		[hours, kd, fi, donate]
	)

	return (
		<div className="flex min-w-0 flex-col gap-7">
			<div className="flex flex-col gap-2">
				<h1
					className={`${mtsExtended.className} text-[28px] leading-none`}
				>
					{t('rpu.title')}
				</h1>
				<p className="text-muted-foreground text-sm">
					{t('rpu.sub_title')}
				</p>
			</div>

			<RPUForm
				donate={donate}
				fi={fi}
				hours={hours}
				kd={kd}
				onDonateChange={setDonate}
				onFiChange={setFi}
				onHoursChange={setHours}
				onKdChange={setKd}
				result={result}
			/>
		</div>
	)
}
