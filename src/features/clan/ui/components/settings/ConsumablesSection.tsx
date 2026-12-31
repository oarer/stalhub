'use client'

import { useTranslations } from 'next-intl'
import { Switch } from '@/components/ui'
import { SettingRow, SettingsSection } from '@/features/me'
import type { BoostMode } from '@/types/clan/clan.type'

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
		<SettingsSection title={t('clan.consumables.title')}>
			<div className="flex flex-col">
				<SettingRow
					description={t('clan.consumables.boosts.modeHint')}
					icon="lucide:flask-conical"
					title={t('clan.consumables.boosts.modeLabel')}
				>
					<Switch
						checked={boostMode === 'ISSUED'}
						onCheckedChange={(checked) => {
							onSetBoostMode(checked ? 'ISSUED' : 'SELF')
						}}
					/>
				</SettingRow>
				<SettingRow
					description={t('clan.consumables.grenade.modeHint')}
					icon="lucide:bomb"
					title={t('clan.consumables.grenade.modeLabel')}
				>
					<Switch
						checked={grenadeMode === 'ISSUED'}
						onCheckedChange={(checked) => {
							onSetGrenadeMode(checked ? 'ISSUED' : 'SELF')
						}}
					/>
				</SettingRow>
			</div>
		</SettingsSection>
	)
}
