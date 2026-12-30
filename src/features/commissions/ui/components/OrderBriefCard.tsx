'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { Card } from '@/components/app-ui/card'
import { Accordion, Divider } from '@/components/ui'
import type { CommissionOrder } from '@/entities/commission'
import { commissionMoney } from '@/entities/commission'
import { FileLinks } from './shared'

export function OrderBriefCard({ order }: { order: CommissionOrder }) {
	const t = useTranslations('commissions')
	return (
		<Card.Root className="flex flex-col gap-3">
			<div className="flex items-center gap-3.5">
				<span className="border-border/70 text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-xl border bg-white/2">
					<Icon className="text-base" icon="lucide:clipboard-list" />
				</span>
				<h2 className="text-[0.8125rem] text-white">
					{t('briefStep')}
				</h2>
			</div>
			{order.brief && (
				<p className="text-[0.75rem] wrap-break-word whitespace-pre-wrap">
					{order.brief}
				</p>
			)}
			<FileLinks files={order.files} />
			{order.items.length > 0 && (
				<ul className="flex flex-col text-[0.75rem]">
					{order.items.map((item, index) => (
						<li
							className="flex justify-between gap-3 border-b border-white/6 py-2.5 last:border-b-0"
							key={item.id ?? index}
						>
							<span>
								{item.title}
								<span className="text-muted-foreground block text-xs">
									{t('days', {
										min: item.days_min,
										max: item.days_max,
									})}
								</span>
							</span>
							<span>
								{commissionMoney(item.amount, order.currency)}
							</span>
						</li>
					))}
				</ul>
			)}
			<Divider />
			<p className="flex justify-between text-[0.8125rem]">
				<span className="text-white/90">{t('total')}</span>
				<span className="text-primary font-mono">
					{commissionMoney(order.total, order.currency)}
				</span>
			</p>
			{order.terms && (
				<Accordion
					items={[
						{
							key: 'terms',
							title: t('terms'),
							content: (
								<>
									<p className="text-sm whitespace-pre-wrap">
										{order.terms}
									</p>
									<p className="text-sm">
										{t('revisions', {
											count: order.revisions,
										})}{' '}
										({order.revisions_used}/
										{order.revisions})
									</p>
								</>
							),
						},
					]}
					size={'sm'}
				/>
			)}
		</Card.Root>
	)
}
