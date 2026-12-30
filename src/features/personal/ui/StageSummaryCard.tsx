'use client'

import { useTranslations } from 'next-intl'
import { Badge } from '@/components/app-ui/badge'
import { Card } from '@/components/app-ui/card'
import { Table } from '@/components/app-ui/table'
import { Tabs } from '@/components/ui'
import { formatKd, formatKda, kdClass } from '@/entities/clan'
import type { PersonalStageStats } from '@/types/personal/personal.type'
import { MapStatsTable } from '@/widgets/clan-session'

export function StageSummaryCard({
	stageStats,
}: {
	stageStats: Omit<PersonalStageStats, 'per_stage'>
}) {
	const t = useTranslations('personal')
	const tc = useTranslations()

	if (!stageStats || stageStats.appearances === 0) {
		return (
			<Card.Root className="flex flex-col gap-2">
				<h3 className="text-[0.8125rem] text-white">
					{t('stagesTitle')}
				</h3>
				<p className="text-muted-foreground font-mono text-[0.625rem] leading-relaxed">
					{t('stagesEmpty')}
				</p>
			</Card.Root>
		)
	}

	return (
		<Card.Root className="flex flex-col gap-4">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<h3 className="text-[0.8125rem] text-white">
					{t('stagesTitle')}
				</h3>
				<div className="flex flex-wrap items-center gap-2">
					<Badge variant="secondary">
						K/D{' '}
						<span
							className={kdClass(
								stageStats.kills,
								stageStats.deaths
							)}
						>
							{formatKd(stageStats.kills, stageStats.deaths)}
						</span>
					</Badge>
					<Badge variant="secondary">
						KDA{' '}
						{formatKda(
							stageStats.kills,
							stageStats.deaths,
							stageStats.assists
						)}
					</Badge>
				</div>
			</div>
			<p className="text-muted-foreground font-mono text-[0.625rem] leading-relaxed">
				{t('stagesHint', {
					sessions: stageStats.sessions,
					appearances: stageStats.appearances,
					kills: stageStats.kills,
				})}
			</p>
			<Tabs.Root defaultValue="clans">
				<Tabs.List className="grid grid-cols-2">
					<Tabs.Trigger value="clans">{t('tabClans')}</Tabs.Trigger>
					<Tabs.Trigger value="maps">{t('tabMaps')}</Tabs.Trigger>
				</Tabs.List>
				<Tabs.Content value="clans">
					{stageStats.per_clan.length > 0 ? (
						<Table.Root className="font-mono">
							<Table.Header>
								<Table.Row className="text-foreground text-left">
									<Table.Head>{t('stagesClan')}</Table.Head>
									<Table.Head className="text-center">
										{tc('clan.sessions.stage')}
									</Table.Head>
									<Table.Head className="text-center">
										{tc('clan.sessions.killsShort')}
									</Table.Head>
									<Table.Head className="text-center">
										{tc('clan.sessions.deathsShort')}
									</Table.Head>
									<Table.Head className="text-center">
										{tc('clan.sessions.assistsShort')}
									</Table.Head>
									<Table.Head className="text-center">
										{tc('clan.sessions.kd')}
									</Table.Head>
									<Table.Head className="text-center">
										KDA
									</Table.Head>
								</Table.Row>
							</Table.Header>
							<Table.Body>
								{stageStats.per_clan.map((c) => (
									<Table.Row
										key={c.clan_id ?? c.name ?? 'personal'}
									>
										<Table.Cell className="max-w-40 truncate">
											{c.tag
												? `[${c.tag}] ${c.name ?? ''}`
												: (c.name ??
													t('stagesPersonal'))}
										</Table.Cell>
										<Table.Cell className="text-foreground text-center">
											{c.sessions}
										</Table.Cell>
										<Table.Cell className="text-foreground text-center">
											{c.kills}
										</Table.Cell>
										<Table.Cell className="text-foreground text-center">
											{c.deaths}
										</Table.Cell>
										<Table.Cell className="text-foreground text-center">
											{c.assists}
										</Table.Cell>
										<Table.Cell
											className={`text-center ${kdClass(c.kills, c.deaths)}`}
										>
											{formatKd(c.kills, c.deaths)}
										</Table.Cell>
										<Table.Cell className="text-muted-foreground text-center">
											{formatKda(
												c.kills,
												c.deaths,
												c.assists
											)}
										</Table.Cell>
									</Table.Row>
								))}
							</Table.Body>
						</Table.Root>
					) : (
						<p className="text-muted-foreground text-sm">
							{t('stagesEmpty')}
						</p>
					)}
				</Tabs.Content>
				<Tabs.Content value="maps">
					{stageStats.per_map.length > 0 ? (
						<MapStatsTable rows={stageStats.per_map} />
					) : (
						<p className="text-muted-foreground text-sm">
							{t('stagesEmpty')}
						</p>
					)}
				</Tabs.Content>
			</Tabs.Root>
		</Card.Root>
	)
}
