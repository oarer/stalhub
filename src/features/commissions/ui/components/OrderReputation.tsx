'use client'

import { Icon } from '@iconify/react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Badge } from '@/components/app-ui/badge'
import { Button } from '@/components/app-ui/button'
import { Card } from '@/components/app-ui/card'
import { ListRowsSkeleton } from '@/components/ui'
import {
	commissionService as api,
	commissionQueries as queries,
} from '@/entities/commission'
import { Area, Feedback, Pages } from './shared'

export function OrderReputation({
	user,
	customer,
}: {
	user: number
	customer: number
}) {
	const t = useTranslations('commissions')
	const [page, setPage] = useState(1)
	const [reason, setReason] = useState('')
	const capabilities = useQuery(queries.capabilities(user))
	const query = useQuery(
		queries.reputation(user, customer, !!capabilities.data?.author, page)
	)
	const report = useMutation({
		mutationFn: (id: string) =>
			api.command(id, {
				key: crypto.randomUUID(),
				version: 1,
				action: 'review_report',
				content: reason,
			}),
		onSuccess: () => setReason(''),
	})
	if (!capabilities.data?.author) return null
	return (
		<Card.Root className="flex flex-col gap-4">
			<div className="flex items-center gap-3.5">
				<span className="border-border/70 text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-xl border bg-white/2">
					<Icon className="text-base" icon="lucide:star" />
				</span>
				<div className="flex min-w-0 flex-col gap-1">
					<h2 className="text-[0.8125rem] text-white">
						{t('rating')}
					</h2>
					<p className="text-muted-foreground font-mono text-[0.625rem] leading-relaxed">
						{t('ratingPrivate')}
					</p>
				</div>
			</div>
			<Feedback error={query.error || report.error} />
			{query.data ? (
				<>
					<p className="text-[0.75rem]">
						{query.data.total
							? t('ratingSummary', {
									average:
										query.data.average?.toFixed(1) ?? '—',
									count: query.data.total,
								})
							: t('noRatings')}
					</p>
					{query.data.data.map((review) => (
						<article
							className="flex flex-col gap-2 border-b border-white/6 pb-4 last:border-b-0 last:pb-0"
							key={review.id}
						>
							<Badge className="w-fit" variant="primary">
								{review.score}/5
							</Badge>
							{review.content && (
								<p className="text-sm whitespace-pre-wrap">
									{review.content}
								</p>
							)}
							{review.artist_id !== user && (
								<Button
									className="w-fit"
									disabled={reason.trim().length < 10}
									loading={report.isPending}
									onClick={() =>
										report.mutate(review.order_id)
									}
									size="sm"
									variant="secondary"
								>
									{t('report')}
								</Button>
							)}
						</article>
					))}
					{query.data.total > 0 && (
						<Area
							label={t('reportHint')}
							onChange={setReason}
							value={reason}
						/>
					)}
					<Pages
						onChange={setPage}
						page={page}
						size={20}
						total={query.data.total}
					/>
				</>
			) : (
				<ListRowsSkeleton count={2} />
			)}
		</Card.Root>
	)
}
