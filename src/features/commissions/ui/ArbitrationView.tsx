'use client'

import { Icon } from '@iconify/react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Badge } from '@/components/app-ui/badge'
import { Button } from '@/components/app-ui/button'
import { Card } from '@/components/app-ui/card'
import { PageHeader } from '@/components/app-ui/page-header'
import { CLink, ListRowsSkeleton } from '@/components/ui'
import type { CommissionCase } from '@/entities/commission'
import {
	commissionService as api,
	commissionQueries as queries,
} from '@/entities/commission'
import { formatDate } from '@/lib/date'
import { ArbitrationDecisionForm } from './components/ArbitrationDecisionForm'
import { Feedback, Pages, Status, usePrivateScope } from './components/shared'

export function ArbitrationView() {
	const t = useTranslations('commissions')
	const tNav = useTranslations()
	const user = usePrivateScope()
	const [page, setPage] = useState(1)
	const capabilities = useQuery(queries.capabilities(user))
	const query = useQuery({
		...queries.cases(user, page),
		enabled:
			!!user &&
			(!!capabilities.data?.arbitrate || !!capabilities.data?.owner),
	})
	const client = useQueryClient()
	const claim = useMutation({
		mutationFn: (entry: CommissionCase) =>
			api.caseCommand(entry.id, {
				action: 'claim',
				key: crypto.randomUUID(),
				version: entry.version,
			}),
		onSettled: () =>
			client.invalidateQueries({
				queryKey: ['commissions', user, 'cases'],
			}),
	})
	return (
		<div className="flex min-w-0 flex-col gap-7">
			<PageHeader
				crumbs={[
					{ label: tNav('me.nav.home'), href: '/me' },
					{ label: t('arbitration') },
				]}
				description={t('externalOnly')}
				title={t('arbitration')}
			/>
			<Feedback
				error={query.error || capabilities.error || claim.error}
			/>
			{capabilities.data &&
				!capabilities.data.arbitrate &&
				!capabilities.data.owner && (
					<p className="text-muted-foreground font-mono text-[0.6875rem]">
						{t('accessDenied')}
					</p>
				)}
			{query.isPending && <ListRowsSkeleton count={5} />}
			{query.data?.data.map((entry) => (
				<Card.Root className="flex flex-col gap-3" key={entry.id}>
					<div className="flex flex-wrap items-center justify-between gap-3">
						<span className="flex items-center gap-3.5">
							<span className="border-border/70 text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-xl border bg-white/2">
								<Icon
									className="text-base"
									icon={
										entry.kind === 'REVIEW'
											? 'lucide:star'
											: 'lucide:scale'
									}
								/>
							</span>
							<span className="flex min-w-0 flex-col gap-0.5">
								<span className="text-[0.8125rem] text-white">
									{entry.kind === 'REVIEW'
										? t('review')
										: t('case')}
								</span>
								<span className="text-muted-foreground font-mono text-[0.625rem]">
									{formatDate(entry.created_at, 'date')}
								</span>
							</span>
						</span>
						<Status value={entry.status} />
					</div>
					{entry.assigned_to === user ? (
						<CLink
							className="text-primary w-fit px-0"
							href={`/me/arbitration/${entry.id}`}
							variant="none"
						>
							{t('caseAssigned')}
						</CLink>
					) : (
						<Button
							className="w-fit"
							disabled={!entry.claimable}
							loading={claim.isPending}
							onClick={() => claim.mutate(entry)}
						>
							{t('claim')}
						</Button>
					)}
				</Card.Root>
			))}
			{query.data?.total === 0 && (
				<div className="flex flex-col items-center gap-2 py-10 text-center">
					<Icon
						className="text-muted-foreground text-3xl"
						icon="lucide:scale"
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

export function ArbitrationCaseView({ id }: { id: string }) {
	const t = useTranslations('commissions')
	const tNav = useTranslations()
	const user = usePrivateScope()
	const query = useQuery(queries.case(user, id))
	const capabilities = useQuery(queries.capabilities(user))
	return (
		<div className="flex min-w-0 flex-col gap-7">
			<PageHeader
				crumbs={[
					{ label: tNav('me.nav.home'), href: '/me' },
					{ label: t('arbitration'), href: '/me/arbitration' },
					{ label: t('case') },
				]}
				title={t('arbitration')}
			/>
			<Feedback error={query.error} />
			{query.isPending && <ListRowsSkeleton />}
			{query.data && (
				<>
					<Status className="w-fit" value={query.data.status} />
					<Card.Root className="flex flex-col gap-3">
						<h2 className="text-[0.8125rem] text-white">
							{t('caseReason')}
						</h2>
						{query.data.reason && (
							<p className="text-sm whitespace-pre-wrap">
								{query.data.reason}
							</p>
						)}
						{query.data.order_id && (
							<CLink
								className="text-primary w-fit px-0"
								href={`/me/commissions/${query.data.order_id}`}
								variant="none"
							>
								{t('briefStep')} · {t('chat')}
							</CLink>
						)}
						{query.data.review && (
							<>
								<Badge className="w-fit">
									{query.data.review.score}/5
								</Badge>
								{query.data.review.content && (
									<p className="text-sm whitespace-pre-wrap">
										{query.data.review.content}
									</p>
								)}
							</>
						)}
					</Card.Root>
					{query.data.decisions?.map((decision) => (
						<Card.Root
							className="flex flex-col gap-3"
							key={decision.id}
						>
							<h2 className="text-[0.8125rem] text-white">
								{t(`outcomes.${decision.outcome}`)}
							</h2>
							{decision.reason && (
								<p className="text-sm whitespace-pre-wrap">
									{decision.reason}
								</p>
							)}
							{decision.obligations && (
								<p className="text-muted-foreground text-sm whitespace-pre-wrap">
									{decision.obligations}
								</p>
							)}
							<time className="text-muted-foreground text-xs">
								{formatDate(decision.created_at)}
							</time>
						</Card.Root>
					))}
					{user &&
						query.data.assigned_to === user &&
						(capabilities.data?.arbitrate ||
							capabilities.data?.owner) && (
							<ArbitrationDecisionForm
								entry={query.data}
								user={user}
							/>
						)}
				</>
			)}
		</div>
	)
}
