'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { Button } from '@/components/app-ui/button'
import { Combobox } from '@/components/app-ui/combobox'
import { Regions } from '@/types/api.type'
import { SettingRow } from './SettingRow'
import { SettingsSection } from './SettingsSection'

const regionOptions = Object.values(Regions).map((region) => ({
	value: region,
	label: `region.${region}`,
}))

interface RegionSectionProps {
	currentRegion: string | null | undefined
	isPending: boolean
	onChange: (region: string) => void
}

export function RegionSection({
	currentRegion,
	isPending,
	onChange,
}: RegionSectionProps) {
	const [region, setRegion] = useState<string>(currentRegion ?? '')
	const t = useTranslations()

	useEffect(() => {
		setRegion(currentRegion ?? '')
	}, [currentRegion])

	return (
		<SettingsSection
			description={t('me.settings.regionDesc')}
			title={t('me.settings.region')}
		>
			<SettingRow
				description={currentRegion ? t(`region.${currentRegion}`) : '—'}
				icon="lucide:globe"
				title={t('me.settings.regionLabel')}
			>
				<Combobox
					className="w-40"
					onValueChange={setRegion}
					options={regionOptions}
					value={region}
				/>
				<Button
					className="gap-2"
					disabled={isPending || region === currentRegion}
					loading={isPending}
					onClick={() => onChange(region)}
					variant="secondary"
				>
					<Icon className="text-base" icon="lucide:refresh-cw" />
					{t('me.settings.regionButton')}
				</Button>
			</SettingRow>
		</SettingsSection>
	)
}
