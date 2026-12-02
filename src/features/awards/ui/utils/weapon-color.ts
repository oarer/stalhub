import type { InfoColor } from '@/entities/items'
import { infoColorMap } from '@/entities/items'

export function weaponColor(color?: string | null): string | undefined {
	if (!color) return undefined
	return infoColorMap[color as InfoColor] ?? undefined
}
