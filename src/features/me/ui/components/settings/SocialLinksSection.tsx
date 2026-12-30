'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { Button } from '@/components/app-ui/button'
import Input from '@/components/app-ui/input'
import { SettingRow } from './SettingRow'
import { SettingsSection } from './SettingsSection'

export const SOCIAL_NETWORKS = [
	'telegram',
	'youtube',
	'twitch',
	'boosty',
	'x',
	'tiktok',
]

export const SOCIAL_ICONS: Record<string, string> = {
	telegram: 'mingcute:telegram-fill',
	discord: 'lucide:message-circle',
	youtube: 'lucide:youtube',
	twitch: 'lucide:twitch',
	boosty: 'simple-icons:boosty',
	x: 'prime:twitter',
	tiktok: 'simple-icons:tiktok',
}

export function SocialLinksSection({
	links,
	isPending,
	onSave,
}: {
	links: Record<string, string> | null | undefined
	isPending: boolean
	onSave: (links: Record<string, string>) => void
}) {
	const t = useTranslations()
	const [drafts, setDrafts] = useState<Record<string, string>>({})

	useEffect(() => {
		setDrafts(
			Object.fromEntries(
				SOCIAL_NETWORKS.map((n) => [n, links?.[n] ?? ''])
			)
		)
	}, [links])

	const saved = Object.fromEntries(
		SOCIAL_NETWORKS.map((n) => [n, links?.[n] ?? ''])
	)
	const dirty = JSON.stringify(drafts) !== JSON.stringify(saved)

	const handleSave = () => {
		const pruned: Record<string, string> = {}
		for (const [network, url] of Object.entries(drafts)) {
			const trimmed = url.trim()
			if (trimmed) pruned[network] = trimmed
		}
		onSave(pruned)
	}

	return (
		<SettingsSection
			description={t('me.settings.socialLinksDesc')}
			title={t('me.settings.socialLinks')}
		>
			<div className="flex flex-col gap-4">
				<div className="flex flex-col">
					{SOCIAL_NETWORKS.map((network) => (
						<SettingRow
							childrenClassName="w-full sm:w-64"
							icon={SOCIAL_ICONS[network] ?? 'lucide:link'}
							key={network}
							title={
								network.charAt(0).toUpperCase() +
								network.slice(1)
							}
						>
							<Input
								className="w-full"
								onChange={(e) =>
									setDrafts((prev) => ({
										...prev,
										[network]: e.target.value,
									}))
								}
								placeholder={t(
									'me.settings.socialLinksUrlPlaceholder'
								)}
								value={drafts[network] ?? ''}
							/>
						</SettingRow>
					))}
				</div>
				<div className="flex justify-end">
					<Button
						className="gap-2"
						disabled={!dirty}
						loading={isPending}
						onClick={handleSave}
						size="sm"
						variant="secondary"
					>
						<Icon className="text-base" icon="lucide:check" />
						<span>{t('me.settings.socialLinksSave')}</span>
					</Button>
				</div>
			</div>
		</SettingsSection>
	)
}
