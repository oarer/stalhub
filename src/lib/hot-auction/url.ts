const WS_PATH = '/ws'

export type HotAuctionUrlPreference = 'origin' | 'api'

function toWsProtocol(url: URL): string {
	url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:'
	return url.toString()
}

function parseHttpBase(value?: string | null): URL | null {
	if (!value) return null
	try {
		const url = new URL(value)
		if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
		return url
	} catch {
		return null
	}
}

function atPath(base: URL, path: string): string {
	base.pathname = path
	base.search = ''
	base.hash = ''
	return toWsProtocol(base)
}

export function resolveHotAuctionWsUrl({
	explicit,
	apiBase,
	origin,
	path = WS_PATH,
	prefer = 'origin',
}: {
	explicit?: string | null
	apiBase?: string | null
	origin?: string | null
	path?: string
	prefer?: HotAuctionUrlPreference
}): string | null {
	const explicitValue = explicit?.trim()
	if (explicitValue) {
		if (/^wss?:\/\//i.test(explicitValue)) return explicitValue
		if (/^https?:\/\//i.test(explicitValue)) {
			const url = parseHttpBase(explicitValue)
			return url ? toWsProtocol(url) : null
		}
		const base = parseHttpBase(prefer === 'api' ? apiBase : origin)
		if (!base) return null
		return toWsProtocol(new URL(explicitValue, base))
	}

	const originUrl = parseHttpBase(origin)
	const apiUrl = parseHttpBase(apiBase)

	const ordered = prefer === 'api' ? [apiUrl, originUrl] : [originUrl, apiUrl]

	for (const base of ordered) {
		if (base) return atPath(base, path)
	}

	return null
}
