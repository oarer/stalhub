'use client'

import { useTranslations } from 'next-intl'
import { Button } from '@/components/app-ui/button'
import { SettingRow } from './SettingRow'
import { SettingsSection } from './SettingsSection'

export function DangerZoneSection({
	onDeleteClick,
}: {
	onDeleteClick: () => void
}) {
	const t = useTranslations()

	return (
		<SettingsSection
			danger
			description={t('me.settings.dangerZoneDesc')}
			title={t('me.settings.dangerZone')}
		>
			<SettingRow
				description={t('me.settings.deleteAccountDesc')}
				icon="lucide:triangle-alert"
				title={t('me.settings.deleteAccount')}
			>
				<Button onClick={onDeleteClick} size="sm" variant="danger">
					{t('me.settings.delete')}
				</Button>
			</SettingRow>
		</SettingsSection>
	)
}
