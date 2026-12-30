'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/app-ui/button'
import { SettingsPanel } from './SettingsPanel'

interface SyncSectionProps {
	isPending: boolean
	onSync: () => void
}

export function SyncSection({ isPending, onSync }: SyncSectionProps) {
	const t = useTranslations()
	return (
		<SettingsPanel
			description={t('clan.settings.syncDesc')}
			icon="lucide:refresh-cw"
			title={t('clan.settings.syncTitle')}
		>
			<div className="flex justify-end">
				<Button
					className="gap-2"
					disabled={isPending}
					loading={isPending}
					onClick={onSync}
					variant={'secondary'}
				>
					<Icon className="text-base" icon="lucide:refresh-cw" />
					{t('clan.settings.syncButton')}
				</Button>
			</div>
		</SettingsPanel>
	)
}
