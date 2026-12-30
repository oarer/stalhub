'use client'

import { Icon } from '@iconify/react'

import { useTranslations } from 'next-intl'
import { Card } from '@/components/app-ui/card'
import { Table } from '@/components/app-ui/table'
import { formatKd, kdClass } from '@/entities/clan'

interface TopPlayer {
	name: string
	kills: number
	deaths: number
}

interface TopPlayersTableProps {
	topPlayers: TopPlayer[]
}

export function TopPlayersTable({ topPlayers }: TopPlayersTableProps) {
	const t = useTranslations()

	if (topPlayers.length === 0) {
		return (
			<Card.Root className="flex flex-col gap-4 p-5 sm:p-7">
				<div className="flex items-center gap-3">
					<span className="border-border/70 text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-xl border bg-white/2">
						<Icon className="text-base" icon="lucide:bar-chart-3" />
					</span>
					<h2 className="text-[0.8125rem] text-white">
						{t('clan.dashboard.topPlayers.title')}
					</h2>
				</div>
				<p className="text-muted-foreground py-4 text-center font-mono text-[0.625rem]">
					{t('clan.dashboard.topPlayers.empty')}
				</p>
			</Card.Root>
		)
	}

	return (
		<Card.Root className="flex flex-col gap-4 p-5 sm:p-7">
			<div className="flex items-center gap-3">
				<span className="border-border/70 text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-xl border bg-white/2">
					<Icon className="text-base" icon="lucide:bar-chart-3" />
				</span>
				<h2 className="text-[0.8125rem] text-white">
					{t('clan.dashboard.topPlayers.title')}
				</h2>
			</div>
			<div className="flex flex-col">
				<Table.Root className={`font-mono`}>
					<Table.Header>
						<Table.Row className="text-foreground text-left">
							<Table.Head>{t('clan.common.player')}</Table.Head>
							<Table.Head className="text-center">
								{t('clan.common.killsShort')}
							</Table.Head>
							<Table.Head className="text-center">
								{t('clan.common.deathsShort')}
							</Table.Head>
							<Table.Head className="text-center">
								{t('clan.common.kd')}
							</Table.Head>
						</Table.Row>
					</Table.Header>

					<Table.Body>
						{topPlayers.map((p) => (
							<Table.Row key={p.name}>
								<Table.Cell>{p.name}</Table.Cell>
								<Table.Cell className="text-foreground text-center">
									{p.kills}
								</Table.Cell>
								<Table.Cell className="text-foreground text-center">
									{p.deaths}
								</Table.Cell>
								<Table.Cell
									className={`text-center ${kdClass(p.kills, p.deaths)}`}
								>
									{formatKd(p.kills, p.deaths)}
								</Table.Cell>
							</Table.Row>
						))}
					</Table.Body>
				</Table.Root>
			</div>
		</Card.Root>
	)
}
