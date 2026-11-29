export interface AdminHotAuctionConfig {
	enabled: boolean
	ttl_ms: number
	jitter_min_ms: number
	jitter_max_ms: number
	max_items_per_conn: number
	max_conns_per_user: number
	max_connections: number
	max_channels: number
	allowed_regions: string[]
	allowed_items: string[]
	auth_required: boolean
	updated_at: string | null
	updated_by: number | null
}

export type AdminHotAuctionConfigPatch = Partial<
	Omit<AdminHotAuctionConfig, 'updated_at' | 'updated_by'>
>

export interface AdminHotAuctionStats {
	connections: number
	unique_users: number
	active_channels: number
	upstream_requests_per_min: number
	cache_hits: number
	cache_misses: number
	errors: number
	dropped: number
	avg_upstream_ms: number
}

export interface AdminHotAuctionConnection {
	id: string
	user_id: number | null
	username: string | null
	ip: string | null
	regions: string[]
	subscriptions: string[]
	connected_at: string
	last_message_at: string | null
	messages: number
}

export interface AdminHotAuctionConnections {
	connections: AdminHotAuctionConnection[]
	total: number
	limit: number
	offset: number
}

export interface AdminHotAuctionConnectionsParams {
	topic?: string
	region?: string
	user?: number
	limit?: number
	offset?: number
}
