'use client'

import { useTranslations } from 'next-intl'
import { Switch } from '@/components/ui'
import { SettingsPanel, SettingsPanelRow } from './SettingsPanel'

interface PublicProfileSectionProps {
	isPublic: boolean
	isPending: boolean
	onToggle: (value: boolean) => void
}

export function PublicProfileSection({
	isPublic,
	isPending,
	onToggle,
}: PublicProfileSectionProps) {
	const t = useTranslations()
	return (
		<SettingsPanel
			description={t('clan.settings.publicDesc')}
			icon="lucide:eye"
			title={t('clan.settings.publicTitle')}
		>
			<SettingsPanelRow
				description={t('clan.settings.publicToggleHint')}
				title={t('clan.settings.publicToggle')}
			>
				<Switch
					checked={isPublic}
					disabled={isPending}
					onCheckedChange={onToggle}
				/>
			</SettingsPanelRow>
		</SettingsPanel>
	)
}
