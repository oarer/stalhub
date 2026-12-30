export const GITHUB_RAW_BASE = 'https://static.stalhub.dev/db'

const DB_CACHE_VERSION = Date.now().toString(36)

export function withDbCacheBust(url: string) {
	const separator = url.includes('?') ? '&' : '?'
	return `${url}${separator}v=${DB_CACHE_VERSION}`
}
