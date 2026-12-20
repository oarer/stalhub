'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { mtsWide } from '@/app/fonts'
import { Table } from '@/components/app-ui/table'
import { cn } from '@/shared/lib/cn'
import { allianceColors } from '@/types/player.type'
import type { UnoClanSummary } from '@/types/uno/uno.type'
import { useUnoLocale } from '../../hooks/useUnoLocale'
import { formatUnoValue, normalizeUnoFaction } from '../../utils/uno.utils'
import { UnoRank } from '../UnoRank'

export function LeaderboardTable({ clans }: { clans: UnoClanSummary[] }) {
	const t = useTranslations('uno')
	const locale = useUnoLocale()
	const router = useRouter()

	return (
		<div className="border-primary/25 bg-card/50 rounded-2xl border-2 backdrop-blur-md">
			<Table.Root>
				<Table.Header>
					<Table.Row>
						<Table.Head className="w-10 px-2 text-center sm:w-14 sm:px-5">
							{t('table.rank')}
						</Table.Head>
						<Table.Head className="hidden w-14 px-2 text-center sm:table-cell">
							{t('table.tier')}
						</Table.Head>
						<Table.Head className="px-5">
							{t('table.clan')}
						</Table.Head>
						<Table.Head className="hidden px-5 text-right sm:table-cell">
							{t('table.rating')}
						</Table.Head>
					</Table.Row>
				</Table.Header>
				<Table.Body>
					{clans.map((clan, index) => {
						const href = `/uno/clans/${encodeURIComponent(clan.id)}`
						const faction = normalizeUnoFaction(clan.faction)
						const factionColor = faction
							? allianceColors[faction]
							: undefined
						return (
							<Table.Row
								className="hover:bg-primary/5 cursor-pointer"
								key={clan.id}
								onClick={() => router.push(href)}
							>
								<Table.Cell className="w-10 px-2 text-center align-middle sm:w-14 sm:px-5">
									<span
										className={`${mtsWide.className} text-primary inline-flex items-center align-middle font-semibold sm:text-lg`}
									>
										{clan.position ?? index + 1}
									</span>
								</Table.Cell>
								<Table.Cell className="hidden w-14 px-2 text-center sm:table-cell">
									<UnoRank
										className="text-base"
										rank={clan.tier}
									/>
								</Table.Cell>
								<Table.Cell className="px-5">
									<Link
										className="block min-w-0"
										href={href}
										onClick={(event) =>
											event.stopPropagation()
										}
									>
										<p
											className={cn(
												'block truncate',
												factionColor
											)}
										>
											{clan.tag && (
												<span className="shrink-0 font-semibold">
													[{clan.tag}]{' '}
												</span>
											)}
											{clan.name}
										</p>
									</Link>
								</Table.Cell>
								<Table.Cell className="hidden px-5 text-right font-mono font-semibold sm:table-cell">
									{formatUnoValue(clan.rating, locale)}
								</Table.Cell>
							</Table.Row>
						)
					})}
				</Table.Body>
			</Table.Root>
		</div>
	)
}
