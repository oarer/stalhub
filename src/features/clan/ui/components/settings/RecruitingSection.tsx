'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/app-ui/button'
import Input from '@/components/app-ui/input'
import { Switch } from '@/components/ui'
import type { RecruitmentFormState } from '../../utils/recruitment'
import { SettingsPanel, SettingsPanelRow } from './SettingsPanel'

interface RecruitingSectionProps {
	recruiting: boolean
	form: RecruitmentFormState
	hasSavedLeaderDiscord: boolean
	isPending: boolean
	onToggle: (value: boolean) => void
	onFieldChange: <K extends keyof RecruitmentFormState>(
		key: K,
		value: RecruitmentFormState[K]
	) => void
	onSave: () => void
}

export function RecruitingSection({
	recruiting,
	form,
	hasSavedLeaderDiscord,
	isPending,
	onToggle,
	onFieldChange,
	onSave,
}: RecruitingSectionProps) {
	const t = useTranslations()
	const leaderDiscordMissing = !form.leader_discord.trim()

	return (
		<SettingsPanel
			icon="lucide:megaphone"
			title={t('clan.settings.recruitingTitle')}
		>
			<div className="flex flex-col">
				<SettingsPanelRow
					description={t('clan.settings.acceptRequestsHint')}
					title={t('clan.settings.acceptRequests')}
				>
					<Switch
						checked={recruiting}
						disabled={
							isPending || (!hasSavedLeaderDiscord && !recruiting)
						}
						onCheckedChange={onToggle}
					/>
				</SettingsPanelRow>

				<div className="grid gap-3 border-b border-white/6 py-4 md:grid-cols-2">
					<Input
						label="clan.settings.recruitmentFields.leaderDiscord"
						maxLength={100}
						onChange={(event) =>
							onFieldChange('leader_discord', event.target.value)
						}
						required
						value={form.leader_discord}
					/>
					<Input
						label="clan.settings.recruitmentFields.clanDiscord"
						maxLength={255}
						onChange={(event) =>
							onFieldChange('clan_discord', event.target.value)
						}
						value={form.clan_discord}
					/>
					<Input
						label="clan.settings.recruitmentFields.tier"
						max={3000}
						min={0}
						onChange={(event) =>
							onFieldChange('tier', Number(event.target.value))
						}
						type="number"
						value={form.tier}
					/>
					<Input
						label="clan.settings.recruitmentFields.guildsPerWeek"
						max={300000}
						min={0}
						onChange={(event) =>
							onFieldChange('guilds_per_week', event.target.value)
						}
						type="number"
						value={form.guilds_per_week}
					/>
				</div>

				<SettingsPanelRow
					description={t('clan.settings.paidRecruitmentHint')}
					title={t('clan.settings.paidRecruitment')}
				>
					<Switch
						checked={form.paid_recruitment}
						disabled={isPending}
						onCheckedChange={(value) =>
							onFieldChange('paid_recruitment', value)
						}
					/>
				</SettingsPanelRow>
			</div>

			{leaderDiscordMissing && (
				<p className="text-danger font-mono text-[0.625rem]">
					{t('clan.settings.leaderDiscordRequired')}
				</p>
			)}
			<Button
				className="gap-2 self-start"
				disabled={isPending || leaderDiscordMissing}
				onClick={onSave}
				type="button"
			>
				<Icon className="text-lg" icon="lucide:save" />
				{t('clan.settings.saveRecruitment')}
			</Button>
		</SettingsPanel>
	)
}
