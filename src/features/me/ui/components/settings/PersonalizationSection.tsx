'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/app-ui/button'
import { Switch } from '@/components/ui'
import { SettingRow } from './SettingRow'
import { SettingsSection } from './SettingsSection'

export function PersonalizationSection({
	publicProfileChecked,
	loadoutIsPublic,
	onTogglePublicProfile,
	onToggleLoadoutPublic,
	onOpenLoadoutEditor,
	onOpenBannerEditor,
}: {
	publicProfileChecked: boolean | null | undefined
	loadoutIsPublic: boolean
	onTogglePublicProfile: () => void
	onToggleLoadoutPublic: (checked: boolean) => void
	onOpenLoadoutEditor: () => void
	onOpenBannerEditor: () => void
}) {
	const t = useTranslations()

	return (
		<SettingsSection
			description={t('me.settings.personalizationDesc')}
			title={t('me.settings.personalization')}
		>
			<div className="flex flex-col">
				<SettingRow
					description={t('me.settings.publicProfileDesc')}
					icon="lucide:globe"
					title={t('me.settings.publicProfile')}
				>
					<Switch
						checked={Boolean(publicProfileChecked)}
						onCheckedChange={onTogglePublicProfile}
					/>
				</SettingRow>
				<SettingRow
					description={t('me.settings.showLoadoutDesc')}
					icon="lucide:swords"
					title={t('me.settings.showLoadout')}
				>
					<Switch
						checked={loadoutIsPublic}
						onCheckedChange={onToggleLoadoutPublic}
					/>
				</SettingRow>
				<SettingRow
					description={t('me.settings.editLoadoutDesc')}
					icon="lucide:backpack"
					title={t('me.settings.editLoadout')}
				>
					<Button
						onClick={onOpenLoadoutEditor}
						size="sm"
						variant="ghost"
					>
						<Icon className="text-xl" icon="lucide:pencil" />
					</Button>
				</SettingRow>
				<SettingRow
					description={t('me.settings.bannerDesc')}
					icon="lucide:image"
					title={t('me.settings.banner')}
				>
					<Button
						onClick={onOpenBannerEditor}
						size="sm"
						variant="ghost"
					>
						<Icon className="text-xl" icon="lucide:pencil" />
					</Button>
				</SettingRow>
			</div>
		</SettingsSection>
	)
}
