'use client'

import { Icon } from '@iconify/react'
import {
	useMutation,
	useQueryClient,
	useSuspenseQuery,
} from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { mtsExtended } from '@/app/fonts'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Switch } from '@/components/ui/Switch'
import { Table } from '@/components/ui/Table'
import { Textarea } from '@/components/ui/Textarea'
import { toast } from '@/components/ui/Toast'
import { adminUnoQueries, adminUnoService } from '@/entities/admin'
import { formatDate } from '@/lib/date'
import type { AdminUnoBanInput } from '@/types/admin.type'
import { AdminEmptyRow } from '@/widgets/admin-table'

const QUERY_KEY = ['admin', 'uno']

const numberFmt = new Intl.NumberFormat()

const getBanError = (err: unknown): string | null => {
	if (isAxiosError(err)) {
		const data = err.response?.data as { error?: string } | undefined
		if (data?.error) return data.error
	}
	return null
}

const parseUserId = (value: string): number | null => {
	const trimmed = value.trim()
	if (!/^\d+$/.test(trimmed)) return null
	const id = Number(trimmed)
	return Number.isSafeInteger(id) && id > 0 ? id : null
}

export default function UnoAdminView() {
	const t = useTranslations()
	const queryClient = useQueryClient()

	const { data: bans } = useSuspenseQuery(adminUnoQueries.bans())
	const { data: stats } = useSuspenseQuery(adminUnoQueries.accounts())
	const { data: maintenance } = useSuspenseQuery(
		adminUnoQueries.maintenance()
	)

	const [userId, setUserId] = useState('')
	const [reason, setReason] = useState('')
	const [formError, setFormError] = useState<string | null>(null)
	const [banTarget, setBanTarget] = useState<number | null>(null)
	const [banTargetLabel, setBanTargetLabel] = useState('')
	const [banTargetReason, setBanTargetReason] = useState('')
	const [unbanTarget, setUnbanTarget] = useState<number | null>(null)

	const [maintenanceEnabled, setMaintenanceEnabled] = useState(
		maintenance.enabled
	)
	const [maintenanceMessage, setMaintenanceMessage] = useState(
		maintenance.message
	)

	useEffect(() => {
		setMaintenanceEnabled(maintenance.enabled)
		setMaintenanceMessage(maintenance.message)
	}, [maintenance.enabled, maintenance.message])

	const invalidate = () =>
		queryClient.invalidateQueries({ queryKey: QUERY_KEY })

	const resetForm = () => {
		setUserId('')
		setReason('')
		setFormError(null)
	}

	const banMutation = useMutation({
		mutationFn: (input: AdminUnoBanInput) => adminUnoService.ban(input),
		onSuccess: (_data, input) => {
			toast.success(t('admin.uno.toast.banned', { id: input.user_id }))
			resetForm()
			setBanTarget(null)
			setBanTargetReason('')
			invalidate()
		},
		onError: (err) => {
			const message = getBanError(err)
			if (message) setFormError(message)
			else toast.error(t('admin.uno.toast.error'))
		},
	})

	const unbanMutation = useMutation({
		mutationFn: (target: number) => adminUnoService.unban(target),
		onSuccess: (_data, target) => {
			toast.success(t('admin.uno.toast.unbanned', { id: target }))
			setUnbanTarget(null)
			invalidate()
		},
		onError: () => toast.error(t('admin.uno.toast.error')),
	})

	const maintenanceMutation = useMutation({
		mutationFn: (enabled: boolean) =>
			adminUnoService.setMaintenance({
				enabled,
				message: maintenanceMessage,
			}),
		onSuccess: (data) => {
			setMaintenanceEnabled(data.enabled)
			setMaintenanceMessage(data.message)
			toast.success(
				data.enabled
					? t('admin.uno.maintenance.toast.enabled')
					: t('admin.uno.maintenance.toast.disabled')
			)
			invalidate()
		},
		onError: () => {
			setMaintenanceEnabled(maintenance.enabled)
			toast.error(t('admin.uno.toast.error'))
		},
	})

	const saveMaintenanceMessage = () => {
		maintenanceMutation.mutate(maintenanceEnabled)
	}

	const submitBan = () => {
		const id = parseUserId(userId)
		if (id === null) {
			setFormError(t('admin.uno.bans.form.invalid'))
			return
		}
		setFormError(null)
		banMutation.mutate({
			user_id: id,
			reason: reason.trim() || undefined,
		})
	}

	const confirmBanTarget = () => {
		if (banTarget === null) return
		setFormError(null)
		banMutation.mutate({
			user_id: banTarget,
			reason: banTargetReason.trim() || undefined,
		})
	}

	return (
		<div className="flex flex-col gap-6">
			<h1
				className={`${mtsExtended.className} text-[28px] leading-none font-semibold`}
			>
				{t('admin.uno.title')}
			</h1>

			<Card.Root>
				<Card.Header>
					<Card.Title>
						<Icon icon="lucide:hard-hat" />
						{t('admin.uno.maintenance.title')}
					</Card.Title>
				</Card.Header>
				<Card.Content className="flex flex-col gap-3">
					<div className="flex flex-wrap items-center justify-between gap-4">
						<Switch
							checked={maintenanceEnabled}
							disabled={maintenanceMutation.isPending}
							id="uno-maintenance-enabled"
							label={t('admin.uno.maintenance.enabled')}
							onCheckedChange={(enabled) =>
								maintenanceMutation.mutate(enabled)
							}
						/>
						{maintenance.updated_at && (
							<span className="text-xs text-neutral-400">
								{t('admin.uno.maintenance.updatedAt', {
									date: formatDate(
										maintenance.updated_at,
										'datetime'
									),
								})}
							</span>
						)}
					</div>
					<div className="flex flex-col gap-2">
						<label
							className="text-sm font-medium"
							htmlFor="uno-maintenance-message"
						>
							{t('admin.uno.maintenance.message')}
						</label>
						<Textarea
							id="uno-maintenance-message"
							maxLength={500}
							onChange={(e) =>
								setMaintenanceMessage(e.target.value)
							}
							rows={3}
							value={maintenanceMessage}
						/>
						<div className="flex justify-end">
							<Button
								disabled={
									maintenanceMutation.isPending ||
									maintenanceMessage === maintenance.message
								}
								loading={maintenanceMutation.isPending}
								onClick={saveMaintenanceMessage}
								size="sm"
							>
								{t('admin.uno.maintenance.save')}
							</Button>
						</div>
					</div>
				</Card.Content>
			</Card.Root>

			<Card.Root>
				<Card.Header>
					<Card.Title>
						<Icon icon="lucide:shield-ban" />
						{t('admin.uno.bans.title')}
					</Card.Title>
				</Card.Header>
				<Card.Content className="flex flex-col gap-3">
					<div className="flex flex-col flex-wrap gap-3 md:flex-row md:items-end">
						<div className="w-full flex-1 md:w-56">
							<Input
								label="admin.uno.bans.form.userId"
								min={1}
								onChange={(
									e: React.ChangeEvent<HTMLInputElement>
								) => setUserId(e.target.value)}
								type="number"
								value={userId}
							/>
						</div>
						<div className="w-full flex-1 md:w-72">
							<Input
								label="admin.uno.bans.form.reason"
								onChange={(
									e: React.ChangeEvent<HTMLInputElement>
								) => setReason(e.target.value)}
								value={reason}
							/>
						</div>
						<Button
							disabled={banMutation.isPending}
							loading={banMutation.isPending}
							onClick={submitBan}
						>
							{t('admin.uno.bans.form.submit')}
						</Button>
					</div>
					{formError && (
						<p className="text-xs text-rose-400">{formError}</p>
					)}

					<div className="overflow-x-auto">
						<Table.Root>
							<Table.Header>
								<Table.Row>
									<Table.Head>
										{t('admin.uno.bans.table.account')}
									</Table.Head>
									<Table.Head>
										{t('admin.uno.bans.table.reason')}
									</Table.Head>
									<Table.Head>
										{t('admin.uno.bans.table.date')}
									</Table.Head>
									<Table.Head>
										{t('admin.uno.bans.table.bannedBy')}
									</Table.Head>
									<Table.Head />
								</Table.Row>
							</Table.Header>
							<Table.Body>
								{bans.items.map((ban) => (
									<Table.Row key={ban.user_id}>
										<Table.Cell>
											<div className="flex flex-col">
												<span className="text-sm font-medium">
													{ban.username
														? `@${ban.username}`
														: ban.user_id}
												</span>
												<span className="font-mono text-xs text-neutral-400">
													#{ban.user_id}
												</span>
											</div>
										</Table.Cell>
										<Table.Cell>
											<span className="max-w-64 truncate text-xs text-neutral-400">
												{ban.reason || '—'}
											</span>
										</Table.Cell>
										<Table.Cell>
											<span className="text-xs text-neutral-400">
												{formatDate(
													ban.banned_at,
													'datetime'
												)}
											</span>
										</Table.Cell>
										<Table.Cell>
											<span className="text-xs text-neutral-400">
												{ban.banned_by ?? '—'}
											</span>
										</Table.Cell>
										<Table.Cell>
											<Button
												disabled={
													unbanMutation.isPending
												}
												onClick={() =>
													setUnbanTarget(ban.user_id)
												}
												size="sm"
												variant="danger"
											>
												{t('admin.uno.bans.unban')}
											</Button>
										</Table.Cell>
									</Table.Row>
								))}
								{bans.items.length === 0 && (
									<AdminEmptyRow
										colCount={5}
										message={t('admin.uno.bans.empty')}
									/>
								)}
							</Table.Body>
						</Table.Root>
					</div>
				</Card.Content>
			</Card.Root>

			<Card.Root>
				<Card.Header>
					<div className="flex flex-wrap items-center justify-between gap-2">
						<Card.Title>
							<Icon icon="lucide:activity" />
							{t('admin.uno.stats.title')}
						</Card.Title>
						<div className="flex flex-wrap items-center gap-3 text-xs text-neutral-400">
							<span>
								{t('admin.uno.stats.total', {
									count: numberFmt.format(stats.total_users),
								})}
							</span>
							<span>
								{t('admin.uno.stats.updatedAt', {
									date: formatDate(
										stats.generated_at,
										'datetime'
									),
								})}
							</span>
						</div>
					</div>
				</Card.Header>
				<Card.Content>
					<div className="overflow-x-auto">
						<Table.Root>
							<Table.Header>
								<Table.Row>
									<Table.Head>
										{t('admin.uno.stats.table.account')}
									</Table.Head>
									<Table.Head>
										{t('admin.uno.stats.table.hits')}
									</Table.Head>
									<Table.Head>
										{t('admin.uno.stats.table.status')}
									</Table.Head>
									<Table.Head />
								</Table.Row>
							</Table.Header>
							<Table.Body>
								{stats.items.map((stat) => (
									<Table.Row key={stat.user_id}>
										<Table.Cell>
											<div className="flex flex-col">
												<span className="text-sm font-medium">
													{stat.username
														? `@${stat.username}`
														: stat.user_id}
												</span>
												<span className="font-mono text-xs text-neutral-400">
													#{stat.user_id}
												</span>
											</div>
										</Table.Cell>
										<Table.Cell>
											<span className="font-mono text-sm font-medium">
												{numberFmt.format(stat.hits)}
											</span>
										</Table.Cell>
										<Table.Cell>
											<div className="flex flex-wrap gap-1.5">
												{stat.manual_banned && (
													<span className="rounded-full bg-rose-500/10 px-2 py-0.5 text-xs font-medium text-rose-400">
														{t(
															'admin.uno.stats.badge.manual'
														)}
													</span>
												)}
												{stat.auto_blocked && (
													<span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-400">
														{t(
															'admin.uno.stats.badge.auto'
														)}
													</span>
												)}
												{!stat.manual_banned &&
													!stat.auto_blocked && (
														<span className="text-xs text-neutral-400">
															—
														</span>
													)}
											</div>
										</Table.Cell>
										<Table.Cell>
											<Button
												disabled={
													stat.manual_banned ||
													banMutation.isPending
												}
												onClick={() => {
													setBanTarget(stat.user_id)
													setBanTargetLabel(
														stat.username
															? `@${stat.username}`
															: `#${stat.user_id}`
													)
													setBanTargetReason('')
													setFormError(null)
												}}
												size="sm"
												variant="danger"
											>
												{t('admin.uno.stats.ban')}
											</Button>
										</Table.Cell>
									</Table.Row>
								))}
								{stats.items.length === 0 && (
									<AdminEmptyRow
										colCount={4}
										message={t('admin.uno.stats.empty')}
									/>
								)}
							</Table.Body>
						</Table.Root>
					</div>
				</Card.Content>
			</Card.Root>

			<Modal.Root
				onOpenChange={(o) => {
					if (!o) setUnbanTarget(null)
				}}
				open={unbanTarget !== null}
			>
				<Modal.Content fullScreen={false}>
					<Modal.Header>
						<Modal.Title>
							{t('admin.uno.bans.confirmTitle')}
						</Modal.Title>
						<Modal.Description>
							{t('admin.uno.bans.confirmDescription', {
								id: unbanTarget ?? '',
							})}
						</Modal.Description>
					</Modal.Header>
					<Modal.Footer>
						<Modal.Close>{t('clan.common.cancel')}</Modal.Close>
						<Modal.Action
							closeOnClick
							disabled={unbanMutation.isPending}
							onClick={() =>
								unbanTarget !== null &&
								unbanMutation.mutate(unbanTarget)
							}
							variant="danger"
						>
							{t('admin.uno.bans.unban')}
						</Modal.Action>
					</Modal.Footer>
				</Modal.Content>
			</Modal.Root>

			<Modal.Root
				onOpenChange={(o) => {
					if (!o) setBanTarget(null)
				}}
				open={banTarget !== null}
			>
				<Modal.Content fullScreen={false}>
					<Modal.Header>
						<Modal.Title>{t('admin.uno.bans.title')}</Modal.Title>
						<Modal.Description className="font-mono">
							{banTargetLabel || `#${banTarget ?? ''}`}
						</Modal.Description>
					</Modal.Header>
					<Modal.Footer>
						<div className="w-full">
							<Input
								label="admin.uno.bans.form.reason"
								onChange={(
									e: React.ChangeEvent<HTMLInputElement>
								) => setBanTargetReason(e.target.value)}
								value={banTargetReason}
							/>
						</div>
						{formError && (
							<p className="text-xs text-rose-400">{formError}</p>
						)}
						<Modal.Action
							closeOnClick
							disabled={banMutation.isPending}
							onClick={confirmBanTarget}
							variant="danger"
						>
							{t('admin.uno.bans.form.submit')}
						</Modal.Action>
					</Modal.Footer>
				</Modal.Content>
			</Modal.Root>
		</div>
	)
}
