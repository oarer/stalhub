import type { Message } from '@/entities/items'

export interface ArsenalResponse {
	updatedAt: string
	total: number
	items: Item[]
}

export interface Item {
	name: Message
	drop: boolean
	reputation: number
	weight: number
	currentPrice: number
	limit?: number
	id?: string
	icon?: string
}
