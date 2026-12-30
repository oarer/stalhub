'use client'

import { Icon } from '@iconify/react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/app-ui/button'
import type { User } from '@/entities/user'
import type { ProviderName } from '@/features/me/ui/hooks/useSettingsMutations'
import { SettingRow } from './SettingRow'
import { SettingsSection } from './SettingsSection'

const PROVIDERS: ProviderName[] = ['discord', 'telegram', 'exbo']

interface Props {
	providers: User['providers']
	onLink: (provider: ProviderName) => void
	onUnlink: (provider: ProviderName) => void
	isClanSyncPending: boolean
	onClanSync: () => void
	exbo?: string
}

export function LinkedAccountsSection({
	providers,
	onLink,
	onUnlink,
	isClanSyncPending,
	onClanSync,
	exbo,
}: Props) {
	const t = useTranslations()

	return (
		<SettingsSection
			description={t('me.settings.linkAccountsDesc')}
			title={t('me.settings.linkAccounts')}
		>
			<div className="flex flex-col">
				{PROVIDERS.map((provider) => (
					<SettingRow
						icon={
							<Image
								alt={`${provider} link`}
								height={18}
								src={`/images/other/${provider}.png`}
								width={18}
							/>
						}
						key={provider}
						title={
							provider.charAt(0).toUpperCase() + provider.slice(1)
						}
					>
						{providers[provider] !== null ? (
							<Button
								className="ring-0"
								onClick={() => onUnlink(provider)}
								size="sm"
								variant="danger"
							>
								<Icon icon="lucide:unlink" />
							</Button>
						) : (
							<Button
								onClick={() => onLink(provider)}
								size="sm"
								variant="ghost"
							>
								<Icon icon="lucide:link" />
							</Button>
						)}
					</SettingRow>
				))}
				{exbo && (
					<SettingRow
						description={t('me.settings.syncClansDesc')}
						icon="lucide:refresh-cw"
						title={t('me.settings.syncClansTitle')}
					>
						<Button
							className="gap-2"
							disabled={isClanSyncPending}
							loading={isClanSyncPending}
							onClick={onClanSync}
							size="sm"
							variant="secondary"
						>
							<Icon
								className="text-base"
								icon="lucide:refresh-cw"
							/>
						</Button>
					</SettingRow>
				)}
			</div>
		</SettingsSection>
	)
}
