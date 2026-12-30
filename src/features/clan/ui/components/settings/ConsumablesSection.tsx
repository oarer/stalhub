'use client'

import { useTranslations } from 'next-intl'
import { Switch } from '@/components/ui'
import type { BoostMode } from '@/types/clan/clan.type'
import { SettingsPanel, SettingsPanelRow } from './SettingsPanel'

interface BoostModeSectionProps {
	boostMode: BoostMode
	grenadeMode: BoostMode
	onSetBoostMode: (mode: BoostMode) => void
	onSetGrenadeMode: (mode: BoostMode) => void
}

export function ConsumablesSection({
	boostMode,
	grenadeMode,
	onSetBoostMode,
	onSetGrenadeMode,
}: BoostModeSectionProps) {
	const t = useTranslations()
	return (
		<SettingsPanel
			icon="lucide:flask-conical"
			title={t('clan.consumables.title')}
		>
			<div className="flex flex-col">
				<SettingsPanelRow
					description={t('clan.consumables.boosts.modeHint')}
					title={t('clan.consumables.boosts.modeLabel')}
				>
					<Switch
						checked={boostMode === 'ISSUED'}
						onCheckedChange={(checked) => {
							onSetBoostMode(checked ? 'ISSUED' : 'SELF')
						}}
					/>
				</SettingsPanelRow>
				<SettingsPanelRow
					description={t('clan.consumables.grenade.modeHint')}
					title={t('clan.consumables.grenade.modeLabel')}
				>
					<Switch
						checked={grenadeMode === 'ISSUED'}
						onCheckedChange={(checked) => {
							onSetGrenadeMode(checked ? 'ISSUED' : 'SELF')
						}}
					/>
				</SettingsPanelRow>
			</div>
		</SettingsPanel>
	)
}
