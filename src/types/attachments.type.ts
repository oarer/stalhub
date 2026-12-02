import type { Item } from '@/entities/items'

export type WeaponAttachmentsResponse = {
	weapon: Item
	total: number
	attachments: Item[]
}
