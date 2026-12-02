import type { Author } from '@/types/common.type'

export enum ArticleStatus {
	PENDING = 'PENDING',
	REVIEW = 'REVIEW',
	DENIED = 'DENIED',
	BANNED = 'BANNED',
	APPROVED = 'APPROVED',
}

export enum ArticleType {
	QUEST = 'QUEST',
	GUIDE = 'GUIDE',
	OTHER = 'OTHER',
	STALHUB = 'STALHUB',
	FACTION = 'FACTION',
}

export enum Faction {
	BANDITS = 'BANDITS',
	STALKERS = 'STALKERS',
	ALL = 'ALL',
}

export const FACTION_META: Record<Faction, { label: string; color: string }> = {
	[Faction.BANDITS]: {
		label: 'Бандиты',
		color: 'bg-red-500/10 text-red-400',
	},
	[Faction.STALKERS]: {
		label: 'Сталкеры',
		color: 'bg-green-500/10 text-green-400',
	},
	[Faction.ALL]: {
		label: 'Все',
		color: 'bg-blue-500/10 text-blue-400',
	},
}

export const ARTICLE_STATUS_META: Record<
	ArticleStatus,
	{ label: string; color: string }
> = {
	[ArticleStatus.PENDING]: {
		label: 'Черновик',
		color: 'bg-neutral-500/10 text-neutral-400',
	},
	[ArticleStatus.REVIEW]: {
		label: 'На рассмотрении',
		color: 'bg-yellow-500/10 text-yellow-400',
	},
	[ArticleStatus.DENIED]: {
		label: 'Отклонено',
		color: 'bg-red-500/10 text-red-400',
	},
	[ArticleStatus.BANNED]: {
		label: 'Заблокировано',
		color: 'bg-red-600/10 text-red-500',
	},
	[ArticleStatus.APPROVED]: {
		label: 'Одобрено',
		color: 'bg-green-600/10 text-green-500',
	},
}

export const MAX_VISIBLE_TAGS = 5

export const STATUS_VARIANT: Record<
	ArticleStatus,
	'primary' | 'secondary' | 'danger' | 'success'
> = {
	[ArticleStatus.PENDING]: 'primary',
	[ArticleStatus.REVIEW]: 'secondary',
	[ArticleStatus.DENIED]: 'danger',
	[ArticleStatus.BANNED]: 'danger',
	[ArticleStatus.APPROVED]: 'success',
}

export enum QuestType {
	STORY = 'STORY',
	SIDE = 'SIDE',
}

export interface QuestMapData {
	map_id: string
	map_name?: string
	markers: Array<{ x: number; y: number; label?: string }>
}

export const articleImageUrl = (url: string) =>
	url.startsWith('/uploads/')
		? `${process.env.NEXT_PUBLIC_CDN_URL ?? ''}${url}`
		: url

export type ArticleCoverPanelMode = 'auto' | 'custom' | 'hidden'

export interface ArticleCoverPanelRow {
	label: string
	value: string
	/** bar fill 0..1 */
	fill: number
	/** orange value + bar, otherwise white value + gray bar */
	accent?: boolean
}

export interface ArticleCoverPanel {
	title?: string
	rows?: ArticleCoverPanelRow[]
}

export interface ArticleCoverConfig {
	mode?: ArticleCoverPanelMode
	preset?: string
	panel?: ArticleCoverPanel
	/** custom top-left corner glyph (emoji or short text) */
	icon?: string
}

export interface Article {
	id: string
	title: string
	content: string
	image_url: string | null
	cover_config: ArticleCoverConfig | null
	quest_name: string | null
	quest_type: QuestType | null
	quest_map: QuestMapData | null
	reward_text: string | null
	reward_money: number | null
	faction: Faction | null
	status: ArticleStatus
	type: ArticleType | null
	flags: number | null
	tags: string[]
	views: number
	author: ArticleAuthor
	stars_count: number
	is_starred: boolean
	comments_count: number
	created_at: string
	updated_at: string
}

export interface ArticleAuthor extends Author {
	id: number
	avatar: string | null
}

export interface ArticleCreate {
	title: string
	content: string
	image_url?: string | null
	cover_config?: ArticleCoverConfig | null
	quest_name?: string | null
	quest_type?: QuestType | null
	quest_map?: QuestMapData | null
	reward_text?: string | null
	reward_money?: number | null
	faction?: Faction | null
	type?: ArticleType
	flags?: number
	tags?: string[]
}

export interface ArticleUpdate {
	title?: string
	content?: string
	image_url?: string | null
	cover_config?: ArticleCoverConfig | null
	quest_name?: string | null
	quest_type?: QuestType | null
	quest_map?: QuestMapData | null
	reward_text?: string | null
	reward_money?: number | null
	faction?: Faction | null
	type?: ArticleType
	flags?: number
	tags?: string[]
}

export interface ArticleVersion {
	id: string
	version: number
	title: string
	content: string
	created_at: string
}

export interface ArticleComment {
	id: number
	content: string
	author: ArticleCommentAuthor
	parent_id: number | null
	replies?: ArticleComment[]
	created_at: string
}

export interface ArticleCommentAuthor extends Author {
	id: number
	name: string
	avatar: string | null
}

export interface ArticleCommentCreate {
	content: string
	parent_id?: number
}
