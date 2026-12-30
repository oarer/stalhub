'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import type { ReactNode } from 'react'
import { Badge } from '@/components/app-ui/badge'
import { Card } from '@/components/app-ui/card'
import type { CommissionOrder } from '@/entities/commission'
import { commissionMoney } from '@/entities/commission'
import { formatDate } from '@/lib/date'
import { Status } from './shared'

export type OrderAction = (
	name: string,
	target_id?: string,
	disabled?: boolean
) => ReactNode

export function OrderPaymentsCard({
	order,
	artist,
	customer,
	action,
}: {
	order: CommissionOrder
	artist: boolean
	customer: boolean
	action: OrderAction
}) {
	const t = useTranslations('commissions')
	if (!order.payments.length) return null
	const paid = order.payments
		.filter((p) => p.status === 'RECEIVED')
		.reduce((s, p) => s + p.amount, 0)
	const sent = order.payments
		.filter((p) => p.status === 'SENT')
		.reduce((s, p) => s + p.amount, 0)
	return (
		<Card.Root className="flex flex-col gap-4">
			<div className="flex items-center gap-3.5">
				<span className="border-border/70 text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-xl border bg-white/2">
					<Icon className="text-base" icon="lucide:wallet" />
				</span>
				<div className="flex min-w-0 flex-col gap-1">
					<h2 className="text-[0.8125rem] text-white">
						{t('payments')}
					</h2>
					<p className="text-muted-foreground font-mono text-[0.625rem] leading-relaxed">
						{t('paymentHint')}
					</p>
				</div>
			</div>
			<dl className="grid gap-2 border-y border-white/6 py-3 text-[0.75rem]">
				<div className="flex justify-between">
					<dt>{t('paid')}</dt>
					<dd>{commissionMoney(paid, order.currency)}</dd>
				</div>
				<div className="flex justify-between">
					<dt>{t('pendingPayment')}</dt>
					<dd>{commissionMoney(sent, order.currency)}</dd>
				</div>
				<div className="flex justify-between">
					<dt>{t('remaining')}</dt>
					<dd>
						{commissionMoney(order.total - paid, order.currency)}
					</dd>
				</div>
			</dl>
			{order.payments.map((payment) => (
				<div
					className="flex flex-col gap-2 border-b border-white/6 pb-4 last:border-b-0 last:pb-0"
					key={payment.id}
				>
					<div className="flex flex-wrap items-center justify-between gap-2">
						<h3 className="text-[0.75rem] text-white/90">
							{payment.title}
						</h3>
						<span>
							{commissionMoney(payment.amount, order.currency)}
						</span>
					</div>
					<div className="flex flex-wrap items-center gap-2">
						<Status value={payment.status} />
						{payment.upfront && (
							<Badge variant="exbo">{t('upfront')}</Badge>
						)}
					</div>
					{payment.instructions && (
						<p className="text-sm wrap-break-word whitespace-pre-wrap">
							{payment.instructions}
						</p>
					)}
					{payment.note && (
						<p className="text-muted-foreground text-sm whitespace-pre-wrap">
							{payment.note}
						</p>
					)}
					<div className="flex flex-wrap gap-2">
						{customer &&
							payment.status === 'EXPECTED' &&
							action('payment_sent', payment.id)}
						{artist &&
							payment.status !== 'RECEIVED' &&
							action('payment_received', payment.id)}
						{artist &&
							payment.status === 'SENT' &&
							action('payment_reject', payment.id)}
					</div>
				</div>
			))}
		</Card.Root>
	)
}

export function OrderRefundsCard({
	order,
	artist,
	customer,
	hasFiles,
	action,
}: {
	order: CommissionOrder
	artist: boolean
	customer: boolean
	hasFiles: boolean
	action: OrderAction
}) {
	const t = useTranslations('commissions')
	if (!order.refunds.length) return null
	return (
		<Card.Root className="flex flex-col gap-4">
			<div className="flex items-center gap-3.5">
				<span className="border-border/70 text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-xl border bg-white/2">
					<Icon className="text-base" icon="lucide:rotate-ccw" />
				</span>
				<div className="flex min-w-0 flex-col gap-1">
					<h2 className="text-[0.8125rem] text-white">
						{t('refunds')}
					</h2>
					<p className="text-muted-foreground font-mono text-[0.625rem] leading-relaxed">
						{t('refundHint')}
					</p>
				</div>
			</div>
			{order.refunds.map((refund) => (
				<div
					className="flex flex-col gap-2 border-b border-white/6 pb-4 last:border-b-0 last:pb-0"
					key={refund.id}
				>
					<div className="flex flex-wrap items-center justify-between gap-2">
						<span>
							{commissionMoney(refund.amount, order.currency)}
						</span>
						<Status value={refund.status} />
					</div>
					<span className="text-muted-foreground flex items-center gap-1.5 text-xs">
						<Icon icon="lucide:calendar" />
						{formatDate(refund.due_at, 'date')}
					</span>
					{refund.note && (
						<p className="text-sm whitespace-pre-wrap">
							{refund.note}
						</p>
					)}
					<div className="flex flex-wrap gap-2">
						{artist &&
							['EXPECTED', 'CONTESTED'].includes(refund.status) &&
							action('refund_sent', refund.id, !hasFiles)}
						{customer && refund.status === 'SENT' && (
							<>
								{action('refund_received', refund.id)}
								{action('refund_contest', refund.id)}
							</>
						)}
					</div>
				</div>
			))}
		</Card.Root>
	)
}
