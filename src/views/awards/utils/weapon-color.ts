import type { InfoColor } from '@/types/item.type'
import { infoColorMap } from '@/types/item.type'

export function weaponColor(color?: string | null): string | undefined {
	if (!color) return undefined
	return infoColorMap[color as InfoColor] ?? undefined
}
