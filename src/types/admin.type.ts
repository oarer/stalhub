import type { AwardCategoryKind, LocalizedText } from './awards.type'
import type { ClanSchedule } from './clan/clan.type'
import type {
	CommissionDecision,
	CommissionFile,
	CommissionOrder,
} from './commission.type'

export interface AdminPermission {
	id: number
	name: string
	description: string | null
}

export interface AdminCreatePermission {
	name: string
	description?: string
}

export interface AdminUpdatePermission {
	name?: string
	description?: string
}

export interface AdminRole {
	id: number
	name: string
	description: string | null
	permissions: AdminPermission[]
}

export interface AdminCreateRole {
	name: string
	description?: string
}

export interface AdminUpdateRole {
	name?: string
	description?: string
}

export interface AdminUser {
	id: number
	username: string
	name: string | null
	avatar: string | null
	joined_at: string
	roles: { id: number; name: string }[]
	banned: boolean
}

export interface AdminSession {
	id: number
	ip: string
	user_agent: string
	last_used_at: string
	revoked: boolean
}

export interface AdminUserListParams {
	take?: number
	page?: number
	search?: string
}

export interface AdminBanUser {
	reason?: string
	expires_in?: number
}

export interface AdminAssignPermissions {
	permission_ids: number[]
}

export interface AdminBadge {
	id: number
	name: string
	icon: string | null
	image: string | null
	color: string
}

export interface AdminCreateBadge {
	name: string
	icon?: string | null
	image?: string | null
	color?: string
}

export interface AdminUpdateBadge {
	name?: string
	icon?: string | null
	image?: string | null
	color?: string
}

export interface AdminClan {
	id: string
	name: string
	tag: string
	level: number
	level_points: number
	alliance: string
	description: string
	leader: string
	member_count: number
	region: string
	status: 'FROZEN' | 'ACTIVE'
	is_public: boolean
	recruiting: boolean
	schedule: ClanSchedule | null
	blocked: boolean
	block_reason: string | null
	blocked_at: string | null
	synced_at: string
	created_at: string
	_count?: {
		members: number
		squads: number
		sessions: number
	}
}

export interface AdminClanUpdate {
	name?: string
	tag?: string
	description?: string
	status?: 'FROZEN' | 'ACTIVE'
	is_public?: boolean
	recruiting?: boolean
	region?: string
	schedule?: Partial<ClanSchedule>
}

export interface AdminClanMember {
	id: number
	clan_id: string
	name: string
	rank: string
	join_time: string | null
	user_id: number | null
	user: { id: number; username: string; name: string } | null
	synced_at: string
}

export interface AdminClanStage {
	id: number
	external_id: string
	region: string
	map_name: string
	type: 'TOURNAMENT' | 'BRAWL' | 'BASE_CAPTURE'
	started_at: string
	ended_at: string | null
	stage_number: number | null
	creator_id: number | null
	clan_id: string | null
	_count: {
		screenshots: number
		attendance: number
	}
}

export interface AdminClanStageUpdate {
	map_name?: string
	type?: 'TOURNAMENT' | 'BRAWL' | 'BASE_CAPTURE'
	stage_number?: number | null
	started_at?: string | null
	ended_at?: string | null
	region?: string
}

export interface AdminUserCustomization {
	id?: number
	layout?: string
	banner_mode?: 'COLOR' | 'IMAGE' | 'NONE'
	banner_type?: 'BACKGROUND' | 'HEADER'
	banner_color?: string
	banner_image?: string | null
	card_background?: string
	card_color?: string
	avatar?: 'DISCORD' | 'TELEGRAM' | null
	avatar_image?: string | null
}

export interface AdminUpdateUser {
	username?: string
	name?: string
	onboarded?: boolean
	public_profile?: boolean
	social_links?: Record<string, string>
}

export interface AdminUpdateUserCustomization {
	layout?: 'CLASSIC' | 'MODERN' | 'COMPACT'
	banner_mode?: 'COLOR' | 'IMAGE' | 'NONE'
	banner_type?: 'BACKGROUND' | 'HEADER'
	banner_color?: string
	banner_image?: string | null
	card_background?: 'COLOR' | 'AVATAR' | 'NONE'
	card_color?: string
	avatar?: 'DISCORD' | 'TELEGRAM' | null
}

export interface AdminUserDetail extends AdminUser {
	username_changed_at?: string
	onboarded?: boolean
	social_links?: Record<string, string> | null
	customization?: AdminUserCustomization | null
	discord_auth?: {
		id: number
		discord_id: string
		name: string
		username: string
		avatar_id: string | null
		connected_at: string
	} | null
	telegram_auth?: {
		id: number
		telegram_id: string
		name: string
		login: string | null
		avatar_id: string | null
		connected_at: string
	} | null
	exbo_auth?: {
		id: number
		exbo_id: string
		login: string
		username: string
		region: string | null
		region_changed_at: string | null
		connected_at: string
	} | null
	user_settings?: {
		banned: boolean
		ban_reason: string | null
		ban_expires_at: string | null
		public_profile?: boolean
	} | null
	_count?: {
		sessions: number
		builds: number
		articles: number
		stars: number
	}
}

export interface AdminBanLog {
	id: number
	user_id: number
	rule: string
	severity: 'WARN' | 'BAN'
	auto: boolean
	reason: string
	meta: Record<string, unknown> | null
	created_at: string
	user: { id: number; username: string; name: string | null }
}

export interface AdminBanStats {
	total_warnings: number
	total_bans: number
	auto_banned_users: number
	auto_warned_users: number
	by_rule: { rule: string; severity: string; _count: { _all: number } }[]
}

export interface AdminBanListParams {
	take?: number
	page?: number
	auto?: boolean
	rule?: string
	search?: string
}

export interface AdminScNode {
	id: number
	name: string
	base_url: string
	has_api_key: boolean
	enabled: boolean
	priority: number
	timeout_ms: number
	last_seen_at: string | null
	last_error: string | null
	created_at: string
	updated_at: string
	used: number
	remaining: number
	reset_at: string
}

export interface AdminScTokenUsage {
	id: number
	label: string
	tail: string
	enabled: boolean
	used: number
	remaining: number
	reset_at: string
}

export interface AdminScOverview {
	quota_per_minute: number
	node_quota_per_minute: number
	costs: { default: number; auction: number }
	nodes_up: number
	tokens_up: number
	nodes: AdminScNode[]
	tokens: AdminScTokenUsage[]
}

export interface AdminScNodeInput {
	name: string
	base_url: string
	api_key?: string
	priority?: number
	timeout_ms?: number
	enabled?: boolean
}

export interface AdminScNodePing {
	ok: boolean
	latency_ms?: number
	error?: string
}

export interface AdminScBulkResult {
	created: number
	skipped: number
	total: number
}

export type AdminFeedSourceType = 'TG' | 'YOUTUBE'

export interface AdminFeedSource {
	id: number
	type: AdminFeedSourceType
	external_id: string
	label: string
	enabled: boolean
	last_synced_at: string | null
	created_at: string
	updated_at: string
}

export interface AdminFeedSourceCreate {
	type: AdminFeedSourceType
	external_id: string
	label?: string
}

export interface AdminFeedSourceUpdate {
	external_id?: string
	label?: string
	enabled?: boolean
}

export interface AdminFeedCategory {
	id: number
	name: string
	enabled: boolean
	position: number
	source_ids: number[]
	created_at: string
	updated_at: string
}

export interface AdminFeedCategoryCreate {
	name: string
	enabled?: boolean
	position?: number
	source_ids?: number[]
}

export interface AdminFeedCategoryUpdate {
	name?: string
	enabled?: boolean
	position?: number
	source_ids?: number[]
}

export interface AdminDashboardTrendPoint {
	date: string
	count: number
}

export interface AdminDashboardContentTrendPoint {
	date: string
	builds: number
	articles: number
	arts: number
}

export interface AdminDashboardBanRule {
	rule: string
	severity: 'WARN' | 'BAN'
	count: number
}

export interface AdminDashboardServerOnline {
	region: string
	server_id: string
	online: number
	createdAt?: string
}

export interface AdminDashboardTopBuild {
	id: number
	external_id: string
	title: string
	views: number
	created_at: string
	author: { id: number; username: string; name: string } | null
}

export interface AdminDashboardTopArticle {
	id: number
	external_id: string
	title: string
	views: number
	status: string
	created_at: string
	author: { id: number; username: string; name: string } | null
}

export interface AdminDashboardTopArt {
	id: number
	external_id: string
	title: string | null
	views: number
	created_at: string
}

export interface AdminDashboardTopPlayer {
	id: string
	uuid: string
	username: string
	region: string
	alliance: string
	views: number
}

export interface AdminDashboard {
	generated_at: string
	trend_days: number
	users: {
		total: number
		new_today: number
		new_7d: number
		new_30d: number
		onboarded: number
		public_profiles: number
		active_sessions_24h: number
		active_sessions_7d: number
		revoked_sessions: number
		banned: number
		auto_banned: number
		auto_warned: number
		registration_trend: AdminDashboardTrendPoint[]
		dau_24h: number
		wau_7d: number
	}
	content: {
		builds: { total: number; views: number; new_7d: number }
		articles: {
			total: number
			views: number
			by_status: Record<string, number>
		}
		arts: { total: number; views: number }
		tier_lists: { total: number; views: number }
		comments: { total: number; new_7d: number }
		stars: { total: number }
		creation_trend: AdminDashboardContentTrendPoint[]
	}
	clans: {
		total: number
		recruiting: number
		public: number
		blocked: number
		members_total: number
		by_status: Record<string, number>
	}
	moderation: {
		ban_logs_total: number
		bans_7d: number
		warnings_7d: number
		users_banned: number
		auto_banned: number
		auto_warned: number
		by_rule: AdminDashboardBanRule[]
	}
	system: {
		roles: number
		permissions: number
		badges: number
		notifications: number
		notifications_read: number
	}
	players: {
		popular_players: number
		blacklist_size: number
		player_notes: number
	}
	top: {
		builds: AdminDashboardTopBuild[]
		articles: AdminDashboardTopArticle[]
		arts: AdminDashboardTopArt[]
		players: AdminDashboardTopPlayer[]
	}
}

export type AdminDashboardRange = 7 | 14 | 30 | 90

export interface AdminAuditEntry {
	id: number
	actor_id: number | null
	actor_name: string
	action: string
	entity: string
	entity_id: string | null
	meta: {
		status?: number
		path?: string
		body?: Record<string, unknown> | null
	} | null
	created_at: string
}

export interface AdminAuditList {
	data: AdminAuditEntry[]
	total_count: number
	page: number
	take: number
	facets: { entities: Record<string, number> }
}

export interface AdminAuditListParams {
	take?: number
	page?: number
	search?: string
	entity?: string
	action?: string
	actor_id?: number
}

export interface AdminCronStatus {
	name: string
	pattern: string
	timezone?: string
	last_run_at: string | null
	last_status: 'ok' | 'error' | 'unknown'
	last_error: string | null
	last_duration_ms: number | null
	runs: number
	failures: number
}

export interface AdminScNodeHealth {
	id: number
	name: string
	base_url: string
	has_api_key: boolean
	enabled: boolean
	priority: number
	timeout_ms: number
	last_seen_at: string | null
	last_error: string | null
	created_at: string
	updated_at: string
}

export interface AdminHealth {
	generated_at: string
	uptime_seconds: number
	crons: AdminCronStatus[]
	runtime: {
		requests_total: number
		by_status: Record<string, number>
		top_5xx: { route: string; count: number }[]
		p95_seconds: number
		request_seconds_total: number
		uptime_seconds: number
		mem_heap_mb: number
	}
	sc_nodes: AdminScNodeHealth[]
	server_online: {
		regions: { region: string; online: number; servers: number }[]
		top_servers: {
			region: string
			server_id: string
			online: number
		}[]
	}
	db_size: string
	users: {
		total: number
		dau_24h: number
		wau_7d: number
		active_sessions_24h: number
		new_30d: number
		banned: number
	}
	moderation: {
		ban_logs_total: number
		bans_7d: number
		warnings_7d: number
		users_banned: number
		auto_banned: number
		auto_warned: number
	}
	content: {
		builds: { total: number; views: number; new_7d: number }
		articles: {
			total: number
			views: number
			by_status: Record<string, number>
		}
		arts: { total: number; views: number }
		tier_lists: { total: number; views: number }
		comments: { total: number; new_7d: number }
	}
}

export interface AdminModerationArticle {
	id: number
	external_id: string
	title: string
	type: string
	status: string
	views: number
	created_at: string
	author: { id: number; username: string; name: string } | null
}

export interface AdminModerationArticleList {
	data: AdminModerationArticle[]
	total_count: number
	page: number
	take: number
}

export interface AdminAutoBanEntry {
	id: number
	username: string
	name: string
	joined_at: string
	user_settings: { banned: boolean; auto_warned: boolean } | null
	roles: { name: string; rank: number }[]
	discord_auth: { discord_id: string; username: string } | null
	telegram_auth: { telegram_id: string; login: string } | null
}

export interface AdminAutoBanList {
	data: AdminAutoBanEntry[]
	total_count: number
	page: number
	take: number
}

export interface AdminMultiaccountEntry {
	ip: string
	accounts: {
		id: number
		username: string
		name: string
		banned: boolean
		last_used_at: string
	}[]
	banned_count: number
}

export interface AdminModerationComment {
	id: number
	content: string
	created_at: string
	article: { id: number; external_id: string; title: string } | null
	art: { id: number; title: string } | null
	profile_user: { id: number; username: string } | null
	replies: { id: number }[]
	parent: { id: number } | null
	author: { id: number; username: string; name: string } | null
}

export interface AdminModerationCommentList {
	data: AdminModerationComment[]
	total_count: number
	page: number
	take: number
}

export type AdminNotificationTargetKind = 'all' | 'role' | 'clan' | 'banned'

export interface AdminDisputePerson {
	id: number
	username: string
	name: string | null
}

export interface AdminDisputeOrderSummary {
	id: string
	title: string
	status: string
	currency: string
	total: number
	customer: AdminDisputePerson
	artist: AdminDisputePerson
}

export interface AdminDispute {
	id: string
	order_id: string
	kind: string
	status: string
	reason: string
	opened_by: number
	assigned_to: number | null
	version: number
	created_at: string
	updated_at: string
	order: AdminDisputeOrderSummary
	opened_by_user: AdminDisputePerson | null
	assigned_to_user: AdminDisputePerson | null
}

export interface AdminDisputeListParams {
	take?: number
	page?: number
	status?: string
	kind?: string
	assigned?: 'all' | 'unassigned' | 'me'
	search?: string
}

export interface AdminDisputeStats {
	total: number
	open: number
	resolved: number
	order: number
	review: number
	unassigned: number
	assigned_to_me: number
}

export interface AdminDisputeDetail {
	id: string
	order_id: string
	kind: string
	status: string
	reason: string
	previous_status: string
	opened_by: number
	assigned_to: number | null
	version: number
	created_at: string
	updated_at: string
	decisions: CommissionDecision[]
	review: { score: number; content: string } | null
	opened_by_user: AdminDisputePerson | null
	assigned_to_user: AdminDisputePerson | null
	order: CommissionOrder & { files: CommissionFile[] }
}

export interface AdminDisputeMessage {
	id: number
	author: AdminDisputePerson
	kind: string
	content: string
	created_at: string
	files: CommissionFile[]
}

export interface AdminDisputeMessagePage {
	data: AdminDisputeMessage[]
	has_more: boolean
}

export interface AdminUnoIpStat {
	ip: string
	hits: number
	auto_blocked: boolean
	manual_banned: boolean
}

export interface AdminUnoIpStats {
	generated_at: string
	window_hours: number
	total_ips: number
	items: AdminUnoIpStat[]
}

export interface AdminUnoBan {
	ip: string
	reason: string
	banned_at: string
	banned_by: string | null
}

export interface AdminUnoBanList {
	items: AdminUnoBan[]
}

export interface AdminUnoBanInput {
	ip: string
	reason?: string
}

export interface AdminAwardCampaign {
	id: string
	year: number
	is_test: boolean
	title: string
	status: 'draft' | 'voting' | 'ended' | 'published'
	ends_at: string | null
	created_at: string
	updated_at: string
	categories_count: number
	nominees_count: number
	votes_count: number
}

export interface AdminAwardCategory {
	id: string
	campaign_id: string
	slug: string
	position: number
	kind: AwardCategoryKind
	title_i18n: LocalizedText
	description_i18n: LocalizedText
	image_url: string | null
	allow_suggestions: boolean
	nominees_count: number
}

export interface AdminAwardNominee {
	id: string
	category_id: string
	name: string
	avatar_url: string | null
	date: string | null
	patch_url: string | null
	social_links: { label: string; url: string }[]
	description_i18n: LocalizedText
	clan_id: string | null
	clan_name: string | null
	clan_tag: string | null
	clan_member_count: number | null
	player_uuid: string | null
	player_region: string | null
	player_alliance: string | null
	weapon_id: string | null
	nominated_by: number | null
	status: 'APPROVED' | 'PENDING' | 'REJECTED'
	rejection_reason: string | null
	reviewed_by: number | null
	reviewed_at: string | null
	created_at: string
	updated_at: string
}

export interface AdminAwardVote {
	id: string
	user: { id: number; username: string }
	category_id: string
	nominee_id: string
	created_at: string
	excluded_at: string | null
	excluded_by: number | null
	exclude_reason: string | null
}

export interface AdminAwardResultsNominee {
	id: string
	name: string
	avatar_url: string | null
	votes_count: number
	place: number | null
	manual_place: number | null
	date: string | null
	patch_url: string | null
	social_links: { label: string; url: string }[]
	description_i18n: LocalizedText | null
	clan_id: string | null
	clan_name: string | null
	clan_tag: string | null
	clan_member_count: number | null
	clan_faction: string | null
	player_uuid: string | null
	player_region: string | null
	player_alliance: string | null
	weapon_id?: string | null
}

export interface AdminAwardResultsCategory {
	id: string
	slug: string
	title_i18n: LocalizedText
	description_i18n: LocalizedText
	kind: AwardCategoryKind
	image_url: string | null
	winner_ids: string[]
	total_votes?: number | null
	nominees: AdminAwardResultsNominee[]
	ties: boolean
	tie_ids: string[]
}

export interface AdminAwardResults {
	campaign_id: string
	categories: AdminAwardResultsCategory[]
	can_publish: boolean
	publish_block_reason: 'tie' | null
	published_at: string | null
}

export interface AdminAwardPage<T> {
	items: T[]
	next_cursor: string | null
	has_more: boolean
}

export interface AdminAwardCampaignList {
	items: AdminAwardCampaign[]
}

export interface AdminAwardMetricNominee {
	id: string
	name: string
	avatar_url: string | null
	votes_count: number
	excluded_count: number
	share: number
}

export interface AdminAwardMetricCategory {
	id: string
	slug: string
	kind: AwardCategoryKind
	title_i18n: LocalizedText
	votes_count: number
	excluded_count: number
	nominees_count: number
	nominees: AdminAwardMetricNominee[]
}

export interface AdminAwardMetrics {
	total: number
	excluded: number
	unique_voters: number
	exbo_voters: number
	exbo_users: number
	turnout: number
	timeline: {
		granularity: 'hour' | 'day'
		buckets: { at: string; votes: number }[]
	}
	categories: AdminAwardMetricCategory[]
}

export interface AdminAwardVoteParams {
	cursor?: string
	take?: number
	category_id?: string
	nominee_id?: string
	user_id?: number
	excluded?: boolean
	from?: string
	to?: string
}

export interface AdminAwardCreateCampaignInput {
	year: number
	title?: string
	ends_at?: string | null
	is_test?: boolean
}

export interface AdminAwardUpdateCampaignInput {
	title?: string
	status?: 'draft' | 'voting' | 'ended' | 'published'
	ends_at?: string | null
	is_test?: boolean
}

export type AdminAwardCategoryKind =
	| 'NOMINEES'
	| 'UPDATES'
	| 'CLAN'
	| 'PLAYER'
	| 'WEAPON'

export interface AdminAwardCategoryInput {
	slug?: string
	position: number
	kind: AdminAwardCategoryKind
	title_i18n: LocalizedText
	description_i18n: LocalizedText
	image_url: string
	allow_suggestions?: boolean
}

export interface AdminAwardNomineeInput {
	name: string
	avatar_url?: string | null
	date?: string | null
	patch_url?: string | null
	social_links?: { label: string; url: string }[]
	description_i18n: LocalizedText
	status?: 'APPROVED' | 'PENDING' | 'REJECTED'
	rejection_reason?: string | null
}

export interface AdminAwardVoteUpdateInput {
	excluded: boolean
	reason?: string
}

export interface AdminAwardPlaceInput {
	manual_place: number | null
}

export interface AdminAwardPlaceBulkInput {
	category_id: string
	nominee_id: string
	manual_place: number | null
}
