'use client'

import { useTranslations } from 'next-intl'
import { Switch } from '@/components/ui'
import { SettingRow, SettingsSection } from '@/features/me'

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
		<SettingsSection
			description={t('clan.settings.publicDesc')}
			title={t('clan.settings.publicTitle')}
		>
			<div className="flex flex-col">
				<SettingRow
					description={t('clan.settings.publicToggleHint')}
					icon="lucide:eye"
					title={t('clan.settings.publicToggle')}
				>
					<Switch
						checked={isPublic}
						disabled={isPending}
						onCheckedChange={onToggle}
					/>
				</SettingRow>
			</div>
		</SettingsSection>
	)
}
