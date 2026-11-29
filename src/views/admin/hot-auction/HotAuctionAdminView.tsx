'use client'

import { Icon } from '@iconify/react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { useTranslations } from 'next-intl'
import { useMemo, useState } from 'react'
import { mtsExtended } from '@/app/fonts'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Combobox } from '@/components/ui/Combobox'
import Input from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Pagination } from '@/components/ui/Pagination'
import { Switch } from '@/components/ui/Switch'
import { Table } from '@/components/ui/Table'
import { Textarea } from '@/components/ui/Textarea'
import { toast } from '@/components/ui/Toast'
import { useDebounce } from '@/hooks/useDebounce'
import { formatDate } from '@/lib/date'
import {
	adminHotAuctionQueries,
	adminHotAuctionQueryKey,
} from '@/queries/admin/hot-auction.queries'
import { adminHotAuctionService } from '@/services/admin/hot-auction.service'
import type {
	AdminHotAuctionConfig,
	AdminHotAuctionConfigPatch,
	AdminHotAuctionConnection,
} from '@/types/hot-auction-admin.type'
import { AdminEmptyRow } from '../components/AdminTable'
import { MetricCard, StatCard } from '../dashboard/components/Shared'

const TAKE = 24
const REGION_OPTIONS = ['ru', 'eu'] as const
// Monitoring polls every few seconds; a missing endpoint should not keep flashing.
const RETRY = 1

const numberFmt = new Intl.NumberFormat()

const ERROR_OPTIONS = {
	retry: RETRY,
	retryDelay: 5000,
} as const

type ConfigDraft = {
	enabled: boolean
	ttl_ms: string
	jitter_min_ms: string
	jitter_max_ms: string
	max_items_per_conn: string
	max_conns_per_user: string
	max_connections: string
	max_channels: string
	allowed_regions: string[]
	allowed_items: string
	auth_required: boolean
}

function toDraft(config: AdminHotAuctionConfig): ConfigDraft {
	return {
		enabled: config.enabled,
		ttl_ms: String(config.ttl_ms),
		jitter_min_ms: String(config.jitter_min_ms),
		jitter_max_ms: String(config.jitter_max_ms),
		max_items_per_conn: String(config.max_items_per_conn),
		max_conns_per_user: String(config.max_conns_per_user),
		max_connections: String(config.max_connections),
		max_channels: String(config.max_channels),
		allowed_regions: config.allowed_regions,
		allowed_items: config.allowed_items.join(', '),
		auth_required: config.auth_required,
	}
}

const parseAllowedItems = (value: string) => [
	...new Set(value.split(/[\s,]+/).filter(Boolean)),
]

function validateDraft(draft: ConfigDraft): string | null {
	const ttl = Number(draft.ttl_ms)
	const jitterMin = Number(draft.jitter_min_ms)
	const jitterMax = Number(draft.jitter_max_ms)
	const maxItems = Number(draft.max_items_per_conn)

	if (!Number.isFinite(ttl) || ttl < 1000 || ttl > 120000) return 'ttl'
	if (!Number.isFinite(jitterMin) || jitterMin < 0) return 'jitterMin'
	if (!Number.isFinite(jitterMax) || jitterMax < 0) return 'jitterMax'
	if (jitterMin > jitterMax) return 'jitterRange'
	if (!Number.isFinite(maxItems) || maxItems < 1 || maxItems > 50) {
		return 'maxItems'
	}
	const maxChannels = Number(draft.max_channels)
	if (
		!Number.isInteger(maxChannels) ||
		maxChannels < 0 ||
		maxChannels > 100000
	)
		return 'maxChannels'
	if (draft.allowed_regions.length === 0) return 'regions'
	const itemIds = parseAllowedItems(draft.allowed_items)
	if (
		itemIds.length > 1000 ||
		itemIds.some((id) => !/^[A-Za-z0-9_-]{1,64}$/.test(id))
	)
		return 'allowedItems'
	return null
}

function draftToPatch(draft: ConfigDraft): AdminHotAuctionConfigPatch {
	return {
		enabled: draft.enabled,
		ttl_ms: Number(draft.ttl_ms),
		jitter_min_ms: Number(draft.jitter_min_ms),
		jitter_max_ms: Number(draft.jitter_max_ms),
		max_items_per_conn: Number(draft.max_items_per_conn),
		max_conns_per_user: Number(draft.max_conns_per_user) || 0,
		max_connections: Number(draft.max_connections) || 0,
		max_channels: Number(draft.max_channels),
		allowed_regions: draft.allowed_regions,
		allowed_items: parseAllowedItems(draft.allowed_items),
		auth_required: draft.auth_required,
	}
}

export default function HotAuctionAdminView() {
	const t = useTranslations()

	const statsQuery = adminHotAuctionQueries.stats()
	const configQuery = adminHotAuctionQueries.config()

	const { data: stats, error: statsError } = useQuery({
		...statsQuery,
		...ERROR_OPTIONS,
	})
	const { data: config, error: configError } = useQuery({
		...configQuery,
		...ERROR_OPTIONS,
	})

	const [topic, setTopic] = useState('')
	const [region, setRegion] = useState('')
	const [user, setUser] = useState('')
	const [page, setPage] = useState(1)
	const debouncedUser = useDebounce(user, 300)

	const connectionsParams = useMemo(
		() => ({
			topic: topic || undefined,
			region: region || undefined,
			user: debouncedUser ? Number(debouncedUser) : undefined,
			limit: TAKE,
			offset: (page - 1) * TAKE,
		}),
		[topic, region, debouncedUser, page]
	)

	const { data: connections, error: connectionsError } = useQuery({
		...adminHotAuctionQueries.connections(connectionsParams),
		...ERROR_OPTIONS,
	})

	if (!stats || !config || !connections) {
		return (
			<AdminUnavailable
				error={statsError ?? configError ?? connectionsError}
			/>
		)
	}

	const totalPages = Math.max(1, Math.ceil(connections.total / TAKE))
	const cacheTotal = stats.cache_hits + stats.cache_misses
	const cacheHitRate =
		cacheTotal > 0 ? Math.round((stats.cache_hits / cacheTotal) * 100) : 0

	return (
		<div className="flex flex-col gap-6">
			<div className="flex flex-wrap items-end justify-between gap-2">
				<div>
					<h1
						className={`${mtsExtended.className} text-[28px] leading-none font-semibold`}
					>
						{t('admin.hotAuction.title')}
					</h1>
					<p className="text-muted-foreground mt-2 text-sm">
						{t('admin.hotAuction.subtitle')}
					</p>
				</div>
				<Badge variant={config.enabled ? 'success' : 'secondary'}>
					<Icon
						icon={
							config.enabled
								? 'lucide:radio-tower'
								: 'lucide:power-off'
						}
					/>
					{config.enabled
						? t('admin.hotAuction.enabled')
						: t('admin.hotAuction.disabled')}
				</Badge>
			</div>

			<section className="grid grid-cols-2 gap-3 md:grid-cols-4">
				<MetricCard
					accent="sky"
					icon="lucide:plug"
					label={t('admin.hotAuction.stats.connections')}
					sub={t('admin.hotAuction.stats.uniqueUsers', {
						count: numberFmt.format(stats.unique_users),
					})}
					value={numberFmt.format(stats.connections)}
				/>
				<MetricCard
					accent="violet"
					icon="lucide:radio-tower"
					label={t('admin.hotAuction.stats.channels')}
					sub={t('admin.hotAuction.stats.limit', {
						count: numberFmt.format(config.max_connections),
					})}
					value={numberFmt.format(stats.active_channels)}
				/>
				<MetricCard
					accent="emerald"
					icon="lucide:arrow-left-right"
					label={t('admin.hotAuction.stats.upstreamRpm')}
					sub={t('admin.hotAuction.stats.avgLatency', {
						ms: Math.round(stats.avg_upstream_ms),
					})}
					value={numberFmt.format(stats.upstream_requests_per_min)}
				/>
				<MetricCard
					accent={cacheHitRate >= 50 ? 'emerald' : 'amber'}
					icon="lucide:database"
					label={t('admin.hotAuction.stats.cacheHitRate')}
					sub={t('admin.hotAuction.stats.cacheCounts', {
						hits: numberFmt.format(stats.cache_hits),
						misses: numberFmt.format(stats.cache_misses),
					})}
					value={`${cacheHitRate}%`}
				/>
			</section>

			<section className="grid grid-cols-1 gap-3 lg:grid-cols-3">
				<StatCard
					accent="rose"
					icon="lucide:triangle-alert"
					rows={[
						{
							label: t('admin.hotAuction.stats.errors'),
							value: numberFmt.format(stats.errors),
							accent: stats.errors > 0 ? 'danger' : 'ok',
						},
						{
							label: t('admin.hotAuction.stats.dropped'),
							value: numberFmt.format(stats.dropped),
							accent: stats.dropped > 0 ? 'danger' : 'ok',
						},
					]}
					title={t('admin.hotAuction.health.title')}
				/>
				<StatCard
					accent="primary"
					icon="lucide:timer"
					rows={[
						{
							label: t('admin.hotAuction.config.ttl'),
							value: `${numberFmt.format(config.ttl_ms)} ms`,
						},
						{
							label: t('admin.hotAuction.config.jitter'),
							value: `${numberFmt.format(
								config.jitter_min_ms
							)}–${numberFmt.format(config.jitter_max_ms)} ms`,
						},
						{
							label: t('admin.hotAuction.config.maxItems'),
							value: numberFmt.format(config.max_items_per_conn),
						},
					]}
					title={t('admin.hotAuction.limits')}
				/>
				<StatCard
					accent="cyan"
					icon="lucide:map-pin"
					rows={[
						{
							label: t('admin.hotAuction.config.regions'),
							value:
								config.allowed_regions.length > 0
									? config.allowed_regions.join(', ')
									: '—',
						},
						{
							label: t('admin.hotAuction.config.auth'),
							value: config.auth_required
								? t('admin.hotAuction.config.authOn')
								: t('admin.hotAuction.config.authOff'),
						},
						{
							label: t('admin.hotAuction.config.updated'),
							value: formatDate(config.updated_at, 'datetime'),
						},
					]}
					title={t('admin.hotAuction.regionsTitle')}
				/>
			</section>

			<ConfigCard config={config} />

			<Card.Root className="overflow-hidden p-0">
				<div className="flex flex-wrap items-end gap-3 p-4">
					<div className="w-full md:w-40">
						<Input
							label="admin.hotAuction.connections.topic"
							onChange={(e) => {
								setTopic(e.target.value)
								setPage(1)
							}}
							value={topic}
						/>
					</div>
					<div className="w-full md:w-52">
						<Combobox
							onValueChange={(value) => {
								setRegion(value === 'all' ? '' : value)
								setPage(1)
							}}
							options={[
								{
									value: 'all',
									label: t(
										'admin.hotAuction.filters.allRegions'
									),
								},
								...REGION_OPTIONS.map((value) => ({
									value,
									label: value.toUpperCase(),
								})),
							]}
							placeholder="admin.hotAuction.connections.region"
							translateOptions={false}
							value={region || 'all'}
						/>
					</div>
					<div className="w-full md:w-48">
						<Input
							label="admin.hotAuction.connections.user"
							onChange={(e) => {
								setUser(e.target.value)
								setPage(1)
							}}
							type="number"
							value={user}
						/>
					</div>
				</div>

				<div className="overflow-x-auto">
					<Table.Root>
						<Table.Header>
							<Table.Row>
								<Table.Head>
									{t('admin.hotAuction.connections.id')}
								</Table.Head>
								<Table.Head>
									{t('admin.hotAuction.connections.user')}
								</Table.Head>
								<Table.Head>IP</Table.Head>
								<Table.Head>
									{t(
										'admin.hotAuction.connections.subscriptions'
									)}
								</Table.Head>
								<Table.Head>
									{t(
										'admin.hotAuction.connections.connectedAt'
									)}
								</Table.Head>
								<Table.Head>
									{t(
										'admin.hotAuction.connections.lastMessage'
									)}
								</Table.Head>
								<Table.Head>
									{t('admin.hotAuction.connections.messages')}
								</Table.Head>
								<Table.Head />
							</Table.Row>
						</Table.Header>
						<Table.Body>
							{connections.connections.length === 0 && (
								<AdminEmptyRow
									colCount={8}
									message={t(
										'admin.hotAuction.connections.empty'
									)}
								/>
							)}
							{connections.connections.map((connection) => (
								<ConnectionRow
									connection={connection}
									key={connection.id}
								/>
							))}
						</Table.Body>
					</Table.Root>
				</div>

				<div className="flex flex-wrap items-center justify-between gap-2 px-4 pb-4">
					<span className="text-muted-foreground text-xs">
						{t('admin.hotAuction.connections.total', {
							count: numberFmt.format(connections.total),
						})}
					</span>
					<Pagination
						onPageChange={setPage}
						page={page}
						totalPages={totalPages}
					/>
				</div>
			</Card.Root>
		</div>
	)
}

function AdminUnavailable({ error }: { error: unknown }) {
	const t = useTranslations()

	const status = isAxiosError(error) ? error.response?.status : undefined
	const unauthorized = status === 401 || status === 403

	return (
		<div className="flex flex-col gap-4">
			<div>
				<h1
					className={`${mtsExtended.className} text-[28px] leading-none font-semibold`}
				>
					{t('admin.hotAuction.title')}
				</h1>
				<p className="text-muted-foreground mt-2 text-sm">
					{t('admin.hotAuction.subtitle')}
				</p>
			</div>
			<Alert.Root variant={unauthorized ? 'warning' : 'destructive'}>
				<Alert.Description>
					{unauthorized
						? t('admin.hotAuction.unavailable.forbidden')
						: t('admin.hotAuction.unavailable.backend')}
				</Alert.Description>
			</Alert.Root>
		</div>
	)
}

function ConnectionRow({
	connection,
}: {
	connection: AdminHotAuctionConnection
}) {
	const t = useTranslations()
	const queryClient = useQueryClient()
	const [kickOpen, setKickOpen] = useState(false)
	const [reason, setReason] = useState('')

	const kickMutation = useMutation({
		mutationFn: () =>
			adminHotAuctionService.kick(
				connection.id,
				reason.trim() || undefined
			),
		onSuccess: () => {
			toast.success(t('admin.hotAuction.toast.kicked'))
			setKickOpen(false)
			setReason('')
			void queryClient.invalidateQueries({
				queryKey: adminHotAuctionQueryKey,
			})
		},
		onError: () => toast.error(t('admin.hotAuction.toast.error')),
	})

	return (
		<Table.Row>
			<Table.Cell>
				<span className="font-mono text-xs">{connection.id}</span>
			</Table.Cell>
			<Table.Cell>
				{connection.username ? (
					<span className="text-sm font-semibold">
						{connection.username}
					</span>
				) : (
					<span className="text-muted-foreground text-sm">—</span>
				)}
				{connection.user_id !== null && (
					<span className="text-muted-foreground ms-2 font-mono text-xs">
						#{connection.user_id}
					</span>
				)}
			</Table.Cell>
			<Table.Cell>
				<span className="text-muted-foreground font-mono text-xs">
					{connection.ip ?? '—'}
				</span>
			</Table.Cell>
			<Table.Cell>
				<div className="flex flex-wrap gap-1">
					{connection.subscriptions.length === 0 ? (
						<span className="text-muted-foreground text-xs">—</span>
					) : (
						connection.subscriptions.map((sub) => (
							<Badge key={sub} variant="secondary">
								{sub}
							</Badge>
						))
					)}
				</div>
			</Table.Cell>
			<Table.Cell>
				<span className="text-muted-foreground text-xs">
					{formatDate(connection.connected_at, 'datetime')}
				</span>
			</Table.Cell>
			<Table.Cell>
				<span className="text-muted-foreground text-xs">
					{formatDate(connection.last_message_at, 'time')}
				</span>
			</Table.Cell>
			<Table.Cell>
				<span className="font-mono text-xs">
					{numberFmt.format(connection.messages)}
				</span>
			</Table.Cell>
			<Table.Cell>
				<Modal.Root onOpenChange={setKickOpen} open={kickOpen}>
					<Modal.Trigger asChild>
						<Button
							aria-label={t('admin.hotAuction.connections.kick')}
							size="sm"
							variant="ghost"
						>
							<Icon
								className="text-destructive"
								icon="lucide:unplug"
							/>
						</Button>
					</Modal.Trigger>
					<Modal.Content fullScreen={false}>
						<Modal.Header>
							<Modal.Title>
								{t('admin.hotAuction.connections.kickTitle')}
							</Modal.Title>
							<Modal.Description>
								{t(
									'admin.hotAuction.connections.kickDescription',
									{
										id: connection.id,
									}
								)}
							</Modal.Description>
						</Modal.Header>
						<Modal.Body>
							<div className="flex flex-col gap-2">
								<label
									className="text-muted-foreground text-sm font-medium"
									htmlFor={`kick-reason-${connection.id}`}
								>
									{t(
										'admin.hotAuction.connections.kickReason'
									)}
								</label>
								<Textarea
									className="min-h-20 w-full"
									id={`kick-reason-${connection.id}`}
									maxLength={200}
									onChange={(e) => setReason(e.target.value)}
									placeholder={t(
										'admin.hotAuction.connections.kickReasonPlaceholder'
									)}
									value={reason}
								/>
							</div>
						</Modal.Body>
						<Modal.Footer>
							<Modal.Close>
								{t('admin.hotAuction.connections.cancel')}
							</Modal.Close>
							<Modal.Action
								onClick={() => kickMutation.mutate()}
								variant="danger"
							>
								{t('admin.hotAuction.connections.kick')}
							</Modal.Action>
						</Modal.Footer>
					</Modal.Content>
				</Modal.Root>
			</Table.Cell>
		</Table.Row>
	)
}

function ConfigCard({ config }: { config: AdminHotAuctionConfig }) {
	const t = useTranslations()
	const queryClient = useQueryClient()
	const [draft, setDraft] = useState<ConfigDraft>(() => toDraft(config))

	const patch = (next: Partial<ConfigDraft>) =>
		setDraft((current) => ({ ...current, ...next }))

	const validationError = validateDraft(draft)

	const reset = () => setDraft(toDraft(config))

	const mutation = useMutation({
		mutationFn: () =>
			adminHotAuctionService.updateConfig(draftToPatch(draft)),
		onSuccess: () => {
			toast.success(t('admin.hotAuction.toast.saved'))
			void queryClient.invalidateQueries({
				queryKey: adminHotAuctionQueryKey,
			})
		},
		onError: () => toast.error(t('admin.hotAuction.toast.error')),
	})

	const dirty = JSON.stringify(toDraft(config)) !== JSON.stringify(draft)

	return (
		<Card.Root>
			<Card.Header>
				<Card.Title>
					<Icon icon="lucide:settings-2" />
					{t('admin.hotAuction.config.title')}
				</Card.Title>
			</Card.Header>
			<Card.Content className="flex flex-col gap-4">
				<div className="flex flex-wrap items-center gap-6">
					<Switch
						checked={draft.enabled}
						id="hot-auction-enabled"
						label={t('admin.hotAuction.config.enabled')}
						onCheckedChange={(enabled) => patch({ enabled })}
					/>
					<Switch
						checked={draft.auth_required}
						id="hot-auction-auth"
						label={t('admin.hotAuction.config.auth')}
						onCheckedChange={(auth_required) =>
							patch({ auth_required })
						}
					/>
				</div>

				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
					<Input
						label="admin.hotAuction.config.ttl"
						max={120000}
						min={1000}
						onChange={(e) => patch({ ttl_ms: e.target.value })}
						type="number"
						value={draft.ttl_ms}
					/>
					<Input
						label="admin.hotAuction.config.jitterMin"
						max={60000}
						min={0}
						onChange={(e) =>
							patch({ jitter_min_ms: e.target.value })
						}
						type="number"
						value={draft.jitter_min_ms}
					/>
					<Input
						label="admin.hotAuction.config.jitterMax"
						max={60000}
						min={0}
						onChange={(e) =>
							patch({ jitter_max_ms: e.target.value })
						}
						type="number"
						value={draft.jitter_max_ms}
					/>
					<Input
						label="admin.hotAuction.config.maxItems"
						max={50}
						min={1}
						onChange={(e) =>
							patch({ max_items_per_conn: e.target.value })
						}
						type="number"
						value={draft.max_items_per_conn}
					/>
					<Input
						label="admin.hotAuction.config.maxConnsPerUser"
						min={0}
						onChange={(e) =>
							patch({ max_conns_per_user: e.target.value })
						}
						type="number"
						value={draft.max_conns_per_user}
					/>
					<Input
						label="admin.hotAuction.config.maxConnections"
						min={0}
						onChange={(e) =>
							patch({ max_connections: e.target.value })
						}
						type="number"
						value={draft.max_connections}
					/>
					<Input
						label="admin.hotAuction.config.maxChannels"
						max={100000}
						min={0}
						onChange={(e) =>
							patch({ max_channels: e.target.value })
						}
						type="number"
						value={draft.max_channels}
					/>
				</div>

				<Input
					label="admin.hotAuction.config.allowedItems"
					onChange={(e) => patch({ allowed_items: e.target.value })}
					value={draft.allowed_items}
				/>

				<div className="flex flex-col gap-1.5">
					<span className="text-muted-foreground text-sm font-medium">
						{t('admin.hotAuction.config.regions')}
					</span>
					<Combobox
						maxTagCount={2}
						multiple
						onValuesChange={(values) =>
							patch({ allowed_regions: values })
						}
						options={REGION_OPTIONS.map((value) => ({
							value,
							label: value.toUpperCase(),
						}))}
						placeholder="admin.hotAuction.config.regionsPlaceholder"
						translateOptions={false}
						values={draft.allowed_regions}
					/>
				</div>

				<div className="flex flex-wrap items-center justify-between gap-3">
					<p className="text-muted-foreground text-xs">
						{validationError
							? t(
									`admin.hotAuction.validation.${validationError}`
								)
							: t('admin.hotAuction.config.hint')}
					</p>
					<div className="flex items-center gap-2">
						<Button
							disabled={!dirty || !!validationError}
							onClick={reset}
							variant="ghost"
						>
							{t('admin.hotAuction.config.reset')}
						</Button>
						<Button
							disabled={!dirty || !!validationError}
							loading={mutation.isPending}
							onClick={() => mutation.mutate()}
						>
							{t('admin.hotAuction.config.save')}
						</Button>
					</div>
				</div>
			</Card.Content>
		</Card.Root>
	)
}
