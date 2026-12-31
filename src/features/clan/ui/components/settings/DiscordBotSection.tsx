'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { Button, CLink, CopyButton } from '@/components/ui'
import { SettingRow, SettingsSection } from '@/features/me'
import type { BotGuild, BotLinkToken } from '@/types/clan/clan.type'

interface DiscordBotSectionProps {
	guilds: BotGuild[]
	linkToken: BotLinkToken | null
	isLinkPending: boolean
	unlinkPendingId: string | null
	onGenerate: () => void
	onUnlink: (guildId: string) => void
	onCloseToken: () => void
}

export function DiscordBotSection({
	guilds,
	linkToken,
	isLinkPending,
	unlinkPendingId,
	onGenerate,
	onUnlink,
	onCloseToken,
}: DiscordBotSectionProps) {
	const t = useTranslations()
	return (
		<SettingsSection
			description={t('clan.settings.botLinkHint')}
			title={t('clan.settings.botTitle')}
		>
			{linkToken ? (
				<div className="flex flex-col gap-3 border-b border-white/6 py-4 first:pt-0">
					<div className="flex flex-wrap items-center justify-between gap-3">
						<div className="flex min-w-0 flex-col gap-1">
							<span className="text-[0.75rem] text-white/90">
								{t('clan.settings.botCommandLabel')}
							</span>
							<code className="border-border/70 w-fit rounded-lg border bg-white/2 p-2 font-mono text-xs break-all">
								{linkToken.command}
							</code>
						</div>
						<div className="flex shrink-0 items-center gap-2">
							<CLink
								href="https://discord.com/oauth2/authorize?client_id=1520775494889377832&permissions=8533165861895233&integration_type=0&scope=bot"
								size={'sm'}
								variant={'primary'}
							>
								{t('clan.settings.botInviteLabel')}
							</CLink>
							<CopyButton
								className="p-4"
								text={linkToken.command}
							/>
							<Button
								aria-label={t('clan.common.close')}
								className="h-9 w-9 p-0"
								onClick={onCloseToken}
								variant="ghost"
							>
								<Icon className="text-base" icon="lucide:x" />
							</Button>
						</div>
					</div>
					<span className="text-muted-foreground font-mono text-[0.625rem] leading-relaxed">
						{t('clan.settings.botTokenExpires', {
							minutes: Math.ceil(linkToken.expires_in / 60),
						})}
					</span>
				</div>
			) : (
				<div className="flex flex-col">
					<SettingRow
						icon="lucide:link"
						title={t('clan.settings.botLinkLabel')}
					>
						<Button
							disabled={isLinkPending}
							loading={isLinkPending}
							onClick={onGenerate}
							variant="secondary"
						>
							<Icon icon="lucide:link" />
						</Button>
					</SettingRow>
				</div>
			)}

			<div className="flex flex-col gap-2 pt-4">
				<span className="text-muted-foreground text-[0.6875rem] font-semibold tracking-[0.18em] uppercase">
					{t('clan.settings.botGuildsTitle')}
				</span>
				{guilds.length === 0 ? (
					<span className="text-muted-foreground font-mono text-[0.625rem] leading-relaxed">
						{t('clan.settings.botNoGuilds')}
					</span>
				) : (
					<div className="flex flex-col">
						{guilds.map((guild) => (
							<SettingRow
								icon="lucide:server"
								key={guild.guild_id}
								title={guild.guild_id}
							>
								<Button
									disabled={
										unlinkPendingId === guild.guild_id
									}
									loading={unlinkPendingId === guild.guild_id}
									onClick={() => onUnlink(guild.guild_id)}
									size="sm"
									variant="danger"
								>
									{t('clan.settings.botUnlink')}
								</Button>
							</SettingRow>
						))}
					</div>
				)}
			</div>
		</SettingsSection>
	)
}
