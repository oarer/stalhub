'use client'

import { Icon } from '@iconify/react'
import { useSuspenseQuery } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { useMemo } from 'react'
import { Card } from '@/components/app-ui/card'
import { PageHeader } from '@/components/app-ui/page-header'
import { Table } from '@/components/app-ui/table'
import { Skeleton } from '@/components/ui'
import { clanQueries } from '@/entities/clan'
import { BoostOrder } from './components/grenades/BoostOrder'
import { GrenadeBoxOrder } from './components/grenades/GrenadeBoxOrder'
import { useClanRoles } from './hooks/useClanRoles'

export default function ClanOrdersView() {
	const { data: profile } = useSuspenseQuery(clanQueries.getMe())
	const clanId = profile?.clan?.id
	if (!clanId) return null
	return <ClanOrdersContent clanId={clanId} />
}

function ClanOrdersContent({ clanId }: { clanId: string }) {
	const t = useTranslations()
	const { myMember } = useClanRoles()

	const { data: settings } = useSuspenseQuery(clanQueries.getSettings())

	const { data: boxesData, isLoading: boxesLoading } = useSuspenseQuery(
		clanQueries.getGrenadeBoxes(clanId)
	)

	const { data: boostData, isLoading: boostsLoading } = useSuspenseQuery(
		clanQueries.getBoostOrders()
	)

	const boxes = boxesData?.boxes ?? []
	const boosts = boostData?.orders ?? []

	const { grenadeColumns, grenadeRows } = useMemo(() => {
		const byType = new Map<string, Map<string, number>>()
		for (const box of boxes) {
			const col = box.type
			if (!byType.has(col)) byType.set(col, new Map())
			const row = box.name
			const prev = byType.get(col)?.get(row) ?? 0
			byType.get(col)?.set(row, prev + box.count)
		}
		const cols = [...byType.keys()]
		const rowNames = [...new Set(boxes.map((b) => b.name))]
		const rows = rowNames.map((name) => {
			const cells: Record<string, number> = {}
			for (const col of cols) {
				cells[col] = byType.get(col)?.get(name) ?? 0
			}
			return { name, cells }
		})
		return { grenadeColumns: cols, grenadeRows: rows }
	}, [boxes])

	const { boostColumns, boostRows } = useMemo(() => {
		const byItem = new Map<string, Map<string, number>>()
		for (const order of boosts) {
			const col = order.item_name
			if (!byItem.has(col)) byItem.set(col, new Map())
			const row = order.player.name
			const prev = byItem.get(col)?.get(row) ?? 0
			byItem.get(col)?.set(row, prev + order.count)
		}
		const cols = [...byItem.keys()]
		const rowNames = [...new Set(boosts.map((o) => o.player.name))]
		const rows = rowNames.map((name) => {
			const cells: Record<string, number> = {}
			for (const col of cols) {
				cells[col] = byItem.get(col)?.get(name) ?? 0
			}
			return { name, cells }
		})
		return { boostColumns: cols, boostRows: rows }
	}, [boosts])

	const hasBoxes = grenadeColumns.length > 0
	const hasBoosts = boostColumns.length > 0
	const isLoading = boxesLoading || boostsLoading

	return (
		<div className="flex min-w-0 flex-col gap-7">
			<PageHeader
				actions={
					!isLoading && myMember ? (
						<>
							<GrenadeBoxOrder clanId={clanId} />
							<BoostOrder settings={settings} />
						</>
					) : undefined
				}
				crumbs={[
					{ label: t('me.nav.home'), href: '/me' },
					{ label: t('me.nav.clan'), href: '/me/clan' },
					{ label: t('me.nav.orders') },
				]}
				title={t('me.nav.orders')}
			/>

			{isLoading ? (
				<div className="flex flex-col gap-2">
					{[...Array(3)].map((_, i) => (
						<Skeleton className="h-12 w-full" key={i} />
					))}
				</div>
			) : (
				<div className="flex flex-col gap-4">
					{!hasBoxes && !hasBoosts && (
						<Card.Root className="flex flex-col items-center gap-2 py-8 text-center">
							<Icon
								className="text-muted-foreground text-4xl"
								icon="lucide:clipboard-list"
							/>
							<h3 className="text-[0.8125rem] text-white">
								{t('clan.orders.emptyTitle')}
							</h3>
							<p className="text-muted-foreground font-mono text-[0.625rem] leading-relaxed">
								{t('clan.orders.emptyDesc')}
							</p>
						</Card.Root>
					)}

					{hasBoxes && (
						<Card.Root className="flex flex-col gap-4">
							<div className="flex items-center gap-3">
								<span className="border-border/70 text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-xl border bg-white/2">
									<Icon
										className="text-base"
										icon="lucide:package"
									/>
								</span>
								<h2 className="text-[0.8125rem] text-white">
									{t('clan.grenades.boxOrderTitle')}
								</h2>
							</div>
							<Table.Root>
								<Table.Header>
									<Table.Row>
										<Table.Head className="bg-card sticky left-0 z-1">
											{t('clan.grenades.playerName')}
										</Table.Head>
										{grenadeColumns.map((col) => (
											<Table.Head
												className="text-center"
												key={col}
											>
												{col}
											</Table.Head>
										))}
									</Table.Row>
								</Table.Header>
								<Table.Body>
									{grenadeRows.map((row) => (
										<Table.Row key={row.name}>
											<Table.Cell className="bg-card sticky left-0 z-1 text-sm">
												{row.name}
											</Table.Cell>
											{grenadeColumns.map((col) => (
												<Table.Cell
													className="text-center font-mono text-sm"
													key={col}
												>
													{row.cells[col] > 0
														? row.cells[col]
														: '—'}
												</Table.Cell>
											))}
										</Table.Row>
									))}
								</Table.Body>
							</Table.Root>
						</Card.Root>
					)}

					{hasBoosts && (
						<Card.Root className="flex flex-col gap-4">
							<div className="flex items-center gap-3">
								<span className="border-border/70 text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-xl border bg-white/2">
									<Icon
										className="text-base"
										icon="lucide:flask-conical"
									/>
								</span>
								<h2 className="text-[0.8125rem] text-white">
									{t('clan.boosts.title')}
								</h2>
							</div>
							<Table.Root>
								<Table.Header>
									<Table.Row>
										<Table.Head className="bg-card sticky left-0 z-1">
											{t('clan.grenades.playerName')}
										</Table.Head>
										{boostColumns.map((col) => (
											<Table.Head
												className="text-center"
												key={col}
											>
												{col}
											</Table.Head>
										))}
									</Table.Row>
								</Table.Header>
								<Table.Body>
									{boostRows.map((row) => (
										<Table.Row key={row.name}>
											<Table.Cell className="bg-card sticky left-0 z-1 text-sm">
												{row.name}
											</Table.Cell>
											{boostColumns.map((col) => (
												<Table.Cell
													className="text-center font-mono text-sm"
													key={col}
												>
													{row.cells[col] > 0
														? row.cells[col]
														: '—'}
												</Table.Cell>
											))}
										</Table.Row>
									))}
								</Table.Body>
							</Table.Root>
						</Card.Root>
					)}
				</div>
			)}
		</div>
	)
}
