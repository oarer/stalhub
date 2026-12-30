'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/app-ui/button'
import Input from '@/components/app-ui/input'
import { Switch } from '@/components/ui'
import { OptionDropdown } from '@/features/me'
import {
	type ClanSchedule,
	type SundayActivity,
	TOURNAMENT_DAYS,
} from '@/types/clan/clan.type'
import { SettingsPanel, SettingsPanelRow } from './SettingsPanel'

const SUNDAY_OPTIONS: Array<{ value: SundayActivity; label: string }> = [
	{
		value: 'BASE_CAPTURE',
		label: 'clan.settings.sundayActivities.baseCapture',
	},
	{ value: 'BRAWL', label: 'clan.settings.sundayActivities.brawl' },
	{ value: 'NONE', label: 'clan.settings.sundayActivities.none' },
]

interface ScheduleSectionProps {
	schedule: ClanSchedule
	isPending: boolean
	onFieldChange: (
		key: keyof ClanSchedule,
		value: number | boolean | SundayActivity
	) => void
	onSave: () => void
}

export function ScheduleSection({
	schedule,
	isPending,
	onFieldChange,
	onSave,
}: ScheduleSectionProps) {
	const t = useTranslations()
	return (
		<SettingsPanel
			description={t('clan.settings.scheduleDesc')}
			icon="lucide:calendar-days"
			title={t('clan.settings.scheduleTitle')}
		>
			<div className="flex flex-col">
				<SettingsPanelRow
					title={t('clan.settings.scheduleFields.brawlsPerWeek')}
				>
					<Input
						className="w-28 font-mono"
						max={4}
						min={0}
						onChange={(e) =>
							onFieldChange(
								'brawls_per_week',
								Number(e.target.value)
							)
						}
						type="number"
						value={schedule.brawls_per_week}
					/>
				</SettingsPanelRow>

				<SettingsPanelRow
					description={t('clan.settings.sundayActivityHint')}
					title={t('clan.settings.sundayActivityLabel')}
				>
					<OptionDropdown
						onSelect={(value) =>
							onFieldChange('sunday_activity', value)
						}
						options={SUNDAY_OPTIONS}
						title={
							SUNDAY_OPTIONS.find(
								(option) =>
									option.value === schedule.sunday_activity
							)?.label ?? 'clan.settings.sundayActivities.brawl'
						}
						value={schedule.sunday_activity}
					/>
				</SettingsPanelRow>

				<SettingsPanelRow
					description={t('clan.settings.brawlsMandatoryHint')}
					title={t('clan.settings.brawlsMandatoryLabel')}
				>
					<Switch
						checked={schedule.brawls_mandatory}
						disabled={isPending}
						onCheckedChange={(value) =>
							onFieldChange('brawls_mandatory', value)
						}
					/>
				</SettingsPanelRow>
			</div>

			<p className="text-muted-foreground font-mono text-[0.625rem] leading-relaxed">
				{t('clan.settings.scheduleTotal', {
					tournament: TOURNAMENT_DAYS,
					brawl: schedule.brawls_per_week,
					mandatory: schedule.brawls_mandatory ? 'yes' : 'no',
				})}
			</p>

			<Button
				className="gap-2 self-start"
				disabled={isPending}
				onClick={onSave}
				type="button"
			>
				<Icon className="text-lg" icon="lucide:save" />
				{t('clan.settings.saveSchedule')}
			</Button>
		</SettingsPanel>
	)
}
