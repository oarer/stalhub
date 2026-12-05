const ARTIST_RETURN_KEY = 'artist-return'
const AUTH_RETURN_KEY = 'auth-return'

export function safeArtistReturn(value: string | null): string | null {
	return value && /^\/artists\/[a-zA-Z0-9_]{3,32}$/.test(value) ? value : null
}

export function persistArtistReturn() {
	const value = safeArtistReturn(
		new URLSearchParams(window.location.search).get('returnUrl')
	)
	if (value) sessionStorage.setItem(ARTIST_RETURN_KEY, value)
}

export function consumeArtistReturn(): string | null {
	const value = safeArtistReturn(sessionStorage.getItem(ARTIST_RETURN_KEY))
	sessionStorage.removeItem(ARTIST_RETURN_KEY)
	return value
}

export function safeAuthReturn(value: string | null): string | null {
	if (!value) return null
	if (!value.startsWith('/') || value.startsWith('//')) return null
	if (value.includes('\\')) return null
	if (value === '/auth' || value.startsWith('/auth/')) return null
	if (value.startsWith('/auth?') || value.startsWith('/auth#')) return null
	return value
}

export function persistAuthReturn() {
	const value = safeAuthReturn(
		new URLSearchParams(window.location.search).get('ref')
	)
	if (value) sessionStorage.setItem(AUTH_RETURN_KEY, value)
}

export function getAuthReturn(): string | null {
	return safeAuthReturn(sessionStorage.getItem(AUTH_RETURN_KEY))
}

export function consumeAuthReturn(): string | null {
	const value = getAuthReturn()
	sessionStorage.removeItem(AUTH_RETURN_KEY)
	return value
}
