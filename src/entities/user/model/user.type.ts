import type { Article } from '@/entities/article'
import type { BuildApi } from '@/entities/build-api'
import type { Regions } from '@/types/api.type'
import type { ClanHistoryEntry, PublicClan } from '@/types/clan/clan.type'
import { Alliance } from '@/types/player.type'
import type { Post } from '@/types/post.type'

export interface User {
	id: number
	username: string
	name: string | null
	joined_at: string
	name_changed_at: string | null
	username_changed_at: string | null
	onboarded: boolean
	social_links: Record<string, string> | null

	settings: UserSettings | null
	badges: UserBadge[]
	roles: UserRole[]

	providers: {
		discord: DiscordProvider | null
		telegram: TelegramProvider | null
		exbo: ExboProvider | null
	}

	customization: UserCustomization
}

export interface UserCustomization {
	layout: string
	banner_mode: BannerMode
	banner_type: BannerType
	banner_color: string
	banner_image: string | null
	card_background: CardBackground
	card_color: string
	avatar: string | null
	music_url: string | null
	music_title: string | null
	music_artist: string | null
	music_cover: string | null
}

export type Layout = 'CLASSIC' | 'MODERN' | 'COMPACT'
export type BannerMode = 'COLOR' | 'IMAGE' | 'NONE'
export type BannerType = 'BACKGROUND' | 'HEADER'
export type CardBackground = 'COLOR' | 'AVATAR' | 'NONE'
type AvatarSource = 'DISCORD' | 'TELEGRAM'

export interface UserSettings {
	id: string
	public_profile: boolean
	region?: string | null
	region_changed_at?: string | null
	avatar?: {
		current: string
		available: string[]
	}
	avatar_image?: string | null
}

export interface UserBadge {
	id: number
	name: string
	icon: string | null
	image: string | null
	color: string
}

interface UserRole {
	id: number
	name: string
	description: string | null
}

interface DiscordProvider {
	id: string
	name: string
	username: string
}

interface TelegramProvider {
	id: string
	name: string
	username: string
}

interface ExboProvider {
	id: string
	login: string
	username: string
	region: Regions
}

export interface Session {
	id: number
	ip: string
	user_agent: string
	browser: string
	is_self: boolean
	is_mobile: boolean
	browser_version: string
	last_accessed: Date
}

export interface Notification {
	id: number
	title: string
	content: string
	author: string
	type: number
	read: boolean
	link: string | null
	created_at: string
}

export interface StarredItem {
	id: number
	type: 'build' | 'article' | 'art'
	title: string
	created_at: string
}

export type PublicUser = Pick<
	User,
	'id' | 'username' | 'name' | 'joined_at' | 'badges' | 'customization'
> & {
	stars_count: number
	social_links: Record<string, string> | null

	builds: PublicUserBuild[]
	articles: PublicUserArticle[]
	posts: Post[]

	clan: PublicClan | null
	clan_history: ClanHistoryEntry[]
}

export type PublicUserBuild = Pick<
	BuildApi,
	| 'id'
	| 'title'
	| 'tags'
	| 'created_at'
	| 'data'
	| 'price'
	| 'is_starred'
	| 'stars_count'
> & {
	tags: string
}

export type PublicUserArticle = Pick<
	Article,
	'id' | 'type' | 'title' | 'image_url' | 'created_at' | 'stars_count'
> & {
	tags: string
}

export interface PaginatedResponse<T> {
	data: T[]
	total_count: number
	page: number
	take: number
}

export interface UpdateUserSettingsDto {
	public_profile?: boolean

	name?: string
	username?: string
	region?: string

	layout?: Layout

	banner_mode?: BannerMode
	banner_type?: BannerType
	banner_color?: string
	banner_image?: string

	card_background?: CardBackground
	card_color?: string

	music_url?: string
	music_title?: string
	music_artist?: string
	music_cover?: string

	social_links?: Record<string, string>

	avatar?: AvatarSource
}

export const allianceBackground: Record<Alliance, string> = {
	[Alliance.MERC]: 'bg-linear-to-r from-sky-950 to-sky-500',
	[Alliance.COVENANT]: 'bg-linear-to-r from-purple-950 to-purple-600',
	[Alliance.FREEDOM]: 'bg-linear-to-r from-green-950 to-green-600',
	[Alliance.DUTY]: 'bg-linear-to-r from-red-950 to-red-700',
	[Alliance.BANDITS]: 'bg-linear-to-r from-neutral-900 to-neutral-500',
	[Alliance.STALKERS]: 'bg-linear-to-r from-amber-950 to-yellow-600',
}
