export type ClassValue =
	| string
	| number
	| false
	| null
	| undefined
	| ClassValue[]

function toClassList(value: ClassValue): string[] {
	if (Array.isArray(value)) return value.flatMap(toClassList)
	if (value === null || value === undefined || value === false) return []
	return [String(value)]
}

export function cn(...values: ClassValue[]): string {
	return values.flatMap(toClassList).join(' ')
}
