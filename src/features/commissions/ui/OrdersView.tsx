'use client'

import { Icon } from '@iconify/react'
import { useQuery } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Badge } from '@/components/app-ui/badge'
import { Card } from '@/components/app-ui/card'
import { Combobox } from '@/components/app-ui/combobox'
import { PageHeader } from '@/components/app-ui/page-header'
import { CLink, ListRowsSkeleton, Tabs } from '@/components/ui'
import {
	commissionMoney,
	commissionQueries as queries,
} from '@/entities/commission'
import { Feedback, Pages, Status, usePrivateScope } from './components/shared'

const STATUSES = [
	'PENDING',
	'ACCEPTED',
	'IN_PROGRESS',
	'REVIEW',
	'COMPLETED',
	'CANCELLED',
	'DECLINED',
] as const

export default function OrdersView() {
	const t = useTranslations('commissions')
	const tNav = useTranslations()
	const user = usePrivateScope()
	const [side, setSide] = useState('customer')
	const [page, setPage] = useState(1)
	const [status, setStatus] = useState('')
	const capabilities = useQuery(queries.capabilities(user))
	const query = useQuery(queries.orders(user, side, page, status))
	return (
		<div className="flex min-w-0 flex-col gap-7">
			<PageHeader
				crumbs={[
					{ label: tNav('me.nav.home'), href: '/me' },
					{ label: t('orders') },
				]}
				title={t('orders')}
			/>
			<div className="flex flex-wrap items-center gap-3">
				<Tabs.Root
					onValueChange={(value) => {
						setSide(value)
						setPage(1)
					}}
					value={side}
				>
					<Tabs.List className="w-fit">
						<Tabs.Trigger value="customer">
							{t('customerSide')}
						</Tabs.Trigger>
						<Tabs.Trigger value="artist">
							{t('artistSide')}
						</Tabs.Trigger>
					</Tabs.List>
				</Tabs.Root>
				<Combobox
					className="w-full max-w-56"
					onValueChange={(value) => {
						setStatus(value)
						setPage(1)
					}}
					options={[
						{ label: 'commissions.allStatuses', value: '' },
						...STATUSES.map((s) => ({
							label: `commissions.statuses.${s}`,
							value: s,
						})),
					]}
					placeholder="commissions.allStatuses"
					value={status}
				/>
				<div className="ml-auto flex items-center gap-3">
					{capabilities.data?.author && (
						<CLink
							className="text-primary px-0"
							href="/me/arts/studio"
							variant="none"
						>
							{t('studio')}
						</CLink>
					)}
					{(capabilities.data?.arbitrate ||
						capabilities.data?.owner) && (
						<CLink
							className="text-primary px-0"
							href="/me/arbitration"
							variant="none"
						>
							{t('arbitration')}
						</CLink>
					)}
				</div>
			</div>
			<Feedback error={query.error} />
			{query.isPending && <ListRowsSkeleton count={6} />}
			{query.data?.data.map((order) => (
				<Card.Link
					className="hover:border-border flex flex-col gap-3 px-5 py-4 transition-colors md:flex-row md:items-center md:gap-4"
					href={`/me/commissions/${order.id}`}
					key={order.id}
				>
					<Status
						className="hidden shrink-0 justify-center self-center md:flex"
						value={order.status}
					/>
					<div className="min-w-0 flex-1">
						<h2 className="flex items-center gap-2 text-[0.8125rem] text-white">
							<span className="truncate">{order.title}</span>
							{order.unread && (
								<Badge className="shrink-0" variant="stalhub">
									{t('unread')}
								</Badge>
							)}
						</h2>
						<p className="text-muted-foreground truncate font-mono text-[0.625rem] leading-relaxed">
							{t(side === 'artist' ? 'customer' : 'artist')}:{' '}
							{side === 'artist'
								? order.customer.name || order.customer.username
								: order.artist.name || order.artist.username}
						</p>
						<Status
							className="mt-2 self-start md:hidden"
							value={order.status}
						/>
					</div>
					<span className="hidden shrink-0 font-mono text-[0.6875rem] text-white/90 md:block">
						{commissionMoney(order.total, order.currency)}
					</span>
					<Icon
						className="text-muted-foreground hidden shrink-0 md:block"
						icon="lucide:chevron-right"
					/>
				</Card.Link>
			))}
			{query.data?.total === 0 && (
				<div className="flex flex-col items-center gap-2 py-10 text-center">
					<Icon
						className="text-muted-foreground text-3xl"
						icon="lucide:inbox"
					/>
					<p className="text-muted-foreground font-mono text-[0.625rem]">
						{t('empty')}
					</p>
				</div>
			)}
			<Pages
				onChange={setPage}
				page={page}
				size={20}
				total={query.data?.total ?? 0}
			/>
		</div>
	)
}
