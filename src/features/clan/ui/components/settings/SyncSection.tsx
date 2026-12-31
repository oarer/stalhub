'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui'
import { SettingRow, SettingsSection } from '@/features/me'

interface SyncSectionProps {
	isPending: boolean
	onSync: () => void
}

export function SyncSection({ isPending, onSync }: SyncSectionProps) {
	const t = useTranslations()
	return (
		<SettingsSection title={t('clan.settings.syncTitle')}>
			<div className="flex flex-col">
				<SettingRow
					description={t('clan.settings.syncDesc')}
					icon="lucide:refresh-cw"
					title={t('clan.settings.syncButton')}
				>
					<Button
						className="gap-2"
						disabled={isPending}
						loading={isPending}
						onClick={onSync}
						size="sm"
						variant="secondary"
					>
						<Icon className="text-base" icon="lucide:refresh-cw" />
						{t('clan.settings.syncButton')}
					</Button>
				</SettingRow>
			</div>
		</SettingsSection>
	)
}
