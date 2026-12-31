'use client'

import { useTranslations } from 'next-intl'
import { Card, PageHeader } from '@/components/ui'
import { cn } from '@/shared/lib/cn'
import { ConsumablesSection } from './components/settings/ConsumablesSection'
import { DiscordBotSection } from './components/settings/DiscordBotSection'
import { FreezeSection } from './components/settings/FreezeSection'
import { PublicProfileSection } from './components/settings/PublicProfileSection'
import { RecruitingSection } from './components/settings/RecruitingSection'
import { ScheduleSection } from './components/settings/ScheduleSection'
import { SyncSection } from './components/settings/SyncSection'
import { useClanSettings } from './hooks/useClanSettings'

function SettingsCategory({
	title,
	danger = false,
	children,
}: {
	title: string
	danger?: boolean
	children: React.ReactNode
}) {
	return (
		<div className="flex flex-col gap-3">
			<h2
				className={cn(
					'text-[0.6875rem] font-semibold tracking-[0.18em] uppercase',
					danger ? 'text-destructive' : 'text-muted-foreground'
				)}
			>
				{title}
			</h2>
			<Card.Root className="overflow-hidden p-0">{children}</Card.Root>
		</div>
	)
}

export default function ClanSettingsView() {
	const t = useTranslations()
	const {
		settings,
		isLeader,
		isOfficer,
		isPublic,
		recruiting,
		recruitmentForm,
		hasSavedLeaderDiscord,
		schedule,
		guilds,
		linkToken,
		togglePublic,
		toggleRecruiting,
		setRecruitmentField,
		saveRecruitment,
		setScheduleField,
		saveSchedule,
		setBoostMode,
		setGrenadeMode,
		sync,
		freeze,
		generateBotToken,
		unlinkBot,
		closeBotToken,
		isPublicPending,
		isRecruitingPending,
		isRecruitmentPending,
		isSchedulePending,
		isSyncPending,
		isFreezePending,
		isBotLinkPending,
		unlinkPendingId,
	} = useClanSettings()

	return (
		<div className="flex min-w-0 flex-col gap-7">
			<PageHeader
				crumbs={[
					{ label: t('me.nav.home'), href: '/me' },
					{ label: t('me.nav.clan'), href: '/me/clan' },
					{ label: t('me.nav.settings') },
				]}
				title={t('me.nav.settings')}
			/>
			<div className="flex flex-col gap-7">
				{(isOfficer || isLeader) && (
					<SettingsCategory
						title={t('clan.settings.categories.general')}
					>
						{isOfficer && (
							<PublicProfileSection
								isPending={isPublicPending}
								isPublic={isPublic}
								onToggle={togglePublic}
							/>
						)}
						{isLeader && (
							<RecruitingSection
								form={recruitmentForm}
								hasSavedLeaderDiscord={hasSavedLeaderDiscord}
								isPending={
									isRecruitingPending || isRecruitmentPending
								}
								onFieldChange={setRecruitmentField}
								onSave={saveRecruitment}
								onToggle={toggleRecruiting}
								recruiting={recruiting}
							/>
						)}
						{isLeader && (
							<ScheduleSection
								isPending={isSchedulePending}
								onFieldChange={setScheduleField}
								onSave={saveSchedule}
								schedule={schedule}
							/>
						)}
						{isLeader && (
							<ConsumablesSection
								boostMode={settings.boost_mode}
								grenadeMode={settings.grenade_mode}
								onSetBoostMode={setBoostMode}
								onSetGrenadeMode={setGrenadeMode}
							/>
						)}
					</SettingsCategory>
				)}

				{isOfficer && (
					<SettingsCategory
						title={t('clan.settings.categories.integrations')}
					>
						<SyncSection isPending={isSyncPending} onSync={sync} />
						<DiscordBotSection
							guilds={guilds}
							isLinkPending={isBotLinkPending}
							linkToken={linkToken}
							onCloseToken={closeBotToken}
							onGenerate={generateBotToken}
							onUnlink={unlinkBot}
							unlinkPendingId={unlinkPendingId}
						/>
					</SettingsCategory>
				)}

				{isLeader && (
					<SettingsCategory
						danger
						title={t('clan.settings.categories.danger')}
					>
						<FreezeSection
							isPending={isFreezePending}
							onFreeze={freeze}
						/>
					</SettingsCategory>
				)}
			</div>
		</div>
	)
}
