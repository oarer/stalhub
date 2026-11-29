import { apiClient } from '@/app/api/interceptors/root.interceptor'
import type {
	AdminHotAuctionConfig,
	AdminHotAuctionConfigPatch,
	AdminHotAuctionConnection,
	AdminHotAuctionConnections,
	AdminHotAuctionConnectionsParams,
	AdminHotAuctionStats,
} from '@/types/hot-auction-admin.type'

const BASE = '/api/v1/admin/hot-auction'

const num = (value: unknown, fallback = 0): number =>
	typeof value === 'number' && Number.isFinite(value) ? value : fallback

const bool = (value: unknown, fallback = false): boolean =>
	typeof value === 'boolean' ? value : fallback

const str = (value: unknown): string | null =>
	typeof value === 'string' && value.length > 0 ? value : null

const strList = (value: unknown): string[] =>
	Array.isArray(value)
		? value.filter((item): item is string => typeof item === 'string')
		: []

function subscriptionLabels(value: unknown): string[] {
	if (!Array.isArray(value)) return []
	return value.flatMap((entry) => {
		const data = record(entry)
		const region = str(data.region)
		const item = str(data.item_id)
		return region && item ? [`${region}:${item}`] : []
	})
}

const record = (value: unknown): Record<string, unknown> =>
	value !== null && typeof value === 'object' && !Array.isArray(value)
		? (value as Record<string, unknown>)
		: {}

export function normalizeHotAuctionStats(raw: unknown): AdminHotAuctionStats {
	const data = record(raw)
	return {
		connections: num(data.connections),
		unique_users: num(data.unique_users),
		active_channels: num(data.active_channels),
		upstream_requests_per_min: num(data.upstream_requests_per_minute),
		cache_hits: num(data.cache_hits),
		cache_misses: num(data.cache_misses),
		errors: num(data.errors),
		dropped: num(data.dropped),
		avg_upstream_ms: num(data.average_latency_ms),
	}
}

export function normalizeHotAuctionConfig(raw: unknown): AdminHotAuctionConfig {
	const data = record(raw)
	const regions = strList(data.allowed_regions)
	return {
		enabled: bool(data.enabled, true),
		ttl_ms: num(data.ttl_ms, 15000),
		jitter_min_ms: num(data.jitter_min_ms, 500),
		jitter_max_ms: num(data.jitter_max_ms, 2500),
		max_items_per_conn: num(data.max_items_per_conn, 2),
		max_conns_per_user: num(data.max_conns_per_user),
		max_connections: num(data.max_connections),
		max_channels: num(data.max_channels, 500),
		allowed_regions: regions.length > 0 ? regions : ['ru', 'eu'],
		allowed_items: strList(data.allowed_items),
		auth_required: bool(data.auth_required, true),
		updated_at: str(data.updated_at),
		updated_by:
			typeof data.updated_by === 'number' ? data.updated_by : null,
	}
}

function normalizeConnection(raw: unknown): AdminHotAuctionConnection {
	const data = record(raw)
	return {
		id: String(data.id ?? ''),
		user_id: typeof data.user_id === 'number' ? data.user_id : null,
		username: str(data.username),
		ip: str(data.ip),
		regions: strList(data.regions),
		subscriptions: subscriptionLabels(data.subscriptions),
		connected_at: String(data.connected_at ?? ''),
		last_message_at: str(data.last_message_at),
		messages: num(data.messages),
	}
}

export function normalizeHotAuctionConnections(
	raw: unknown
): AdminHotAuctionConnections {
	const data = record(raw)
	const list = Array.isArray(data.connections) ? data.connections : []
	return {
		connections: list.map(normalizeConnection),
		total: num(data.total, list.length),
		limit: num(data.limit, list.length),
		offset: num(data.offset),
	}
}

class AdminHotAuctionService {
	async stats(): Promise<AdminHotAuctionStats> {
		const { data } = await apiClient.get(`${BASE}/stats`)
		return normalizeHotAuctionStats(data)
	}

	async connections(
		params: AdminHotAuctionConnectionsParams = {}
	): Promise<AdminHotAuctionConnections> {
		const { data } = await apiClient.get(`${BASE}/connections`, { params })
		return normalizeHotAuctionConnections(data)
	}

	async kick(
		id: string,
		reason?: string
	): Promise<AdminHotAuctionConnection | { success: boolean }> {
		const { data } = await apiClient.delete(
			`${BASE}/connections/${encodeURIComponent(id)}`,
			{ data: reason ? { reason } : undefined }
		)
		return data
	}

	async config(): Promise<AdminHotAuctionConfig> {
		const { data } = await apiClient.get(`${BASE}/config`)
		return normalizeHotAuctionConfig(data)
	}

	async updateConfig(
		patch: AdminHotAuctionConfigPatch
	): Promise<AdminHotAuctionConfig> {
		const { data } = await apiClient.patch(`${BASE}/config`, patch)
		return normalizeHotAuctionConfig(data)
	}
}

export const adminHotAuctionService = new AdminHotAuctionService()
