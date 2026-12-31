'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { Button, Input, Switch } from '@/components/ui'
import { SettingRow, SettingsSection } from '@/features/me'
import type { RecruitmentFormState } from '../../utils/recruitment'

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
		<SettingsSection title={t('clan.settings.recruitingTitle')}>
			<div className="flex flex-col gap-5">
				<div className="flex flex-col">
					<SettingRow
						description={t('clan.settings.acceptRequestsHint')}
						icon="lucide:inbox"
						title={t('clan.settings.acceptRequests')}
					>
						<Switch
							checked={recruiting}
							disabled={
								isPending ||
								(!hasSavedLeaderDiscord && !recruiting)
							}
							onCheckedChange={onToggle}
						/>
					</SettingRow>

					<div className="grid gap-3 border-b border-white/6 py-4 md:grid-cols-2">
						<Input
							label="clan.settings.recruitmentFields.leaderDiscord"
							maxLength={100}
							onChange={(event) =>
								onFieldChange(
									'leader_discord',
									event.target.value
								)
							}
							required
							value={form.leader_discord}
						/>
						<Input
							label="clan.settings.recruitmentFields.clanDiscord"
							maxLength={255}
							onChange={(event) =>
								onFieldChange(
									'clan_discord',
									event.target.value
								)
							}
							value={form.clan_discord}
						/>
						<Input
							label="clan.settings.recruitmentFields.tier"
							max={3000}
							min={0}
							onChange={(event) =>
								onFieldChange(
									'tier',
									Number(event.target.value)
								)
							}
							type="number"
							value={form.tier}
						/>
						<Input
							label="clan.settings.recruitmentFields.guildsPerWeek"
							max={300000}
							min={0}
							onChange={(event) =>
								onFieldChange(
									'guilds_per_week',
									event.target.value
								)
							}
							type="number"
							value={form.guilds_per_week}
						/>
					</div>

					<SettingRow
						description={t('clan.settings.paidRecruitmentHint')}
						icon="lucide:wallet"
						title={t('clan.settings.paidRecruitment')}
					>
						<Switch
							checked={form.paid_recruitment}
							disabled={isPending}
							onCheckedChange={(value) =>
								onFieldChange('paid_recruitment', value)
							}
						/>
					</SettingRow>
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
			</div>
		</SettingsSection>
	)
}
