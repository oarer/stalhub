import type { AwardNominee, AwardSocialLink } from '@/types/awards.type'

export type AwardMedia =
	| { kind: 'twitch'; slug: string; url: string }
	| { kind: 'youtube'; id: string; url: string }

export type AwardMediaKind = AwardMedia['kind']

function parseTwitchClip(value: string): string | null {
	try {
		const url = new URL(value)
		const host = url.hostname.toLowerCase()
		if (host === 'clips.twitch.tv') {
			const slug = url.pathname.split('/').filter(Boolean)[0]
			return slug ?? null
		}
		if (host === 'twitch.tv' || host.endsWith('.twitch.tv')) {
			const parts = url.pathname.split('/').filter(Boolean)
			const clipIndex = parts.indexOf('clip')
			if (clipIndex >= 0) return parts[clipIndex + 1] ?? null
		}
	} catch {
		return null
	}
	return null
}

function parseYouTube(value: string): string | null {
	try {
		const url = new URL(value)
		const host = url.hostname.toLowerCase().replace(/^www\./, '')
		if (host === 'youtu.be') {
			return url.pathname.split('/').filter(Boolean)[0] ?? null
		}
		if (host === 'youtube.com' || host === 'm.youtube.com') {
			const v = url.searchParams.get('v')
			if (v) return v
			const parts = url.pathname.split('/').filter(Boolean)
			const [type, id] = parts
			if (
				id &&
				(type === 'shorts' ||
					type === 'embed' ||
					type === 'live' ||
					type === 'v')
			)
				return id
		}
	} catch {
		return null
	}
	return null
}

function mediaFromUrl(url: string): AwardMedia | null {
	const clip = parseTwitchClip(url)
	if (clip) return { kind: 'twitch', slug: clip, url }
	const video = parseYouTube(url)
	if (video) return { kind: 'youtube', id: video, url }
	return null
}

function nomineeUrls(nominee: AwardNominee): string[] {
	const links: AwardSocialLink[] = nominee.social_links ?? []
	const urls = links.map((link) => link.url)
	if (nominee.patch_url) urls.push(nominee.patch_url)
	return urls
}

export function resolveAwardMedia(
	nominee: AwardNominee,
	kind?: AwardMediaKind
): AwardMedia | null {
	for (const url of nomineeUrls(nominee)) {
		const media = mediaFromUrl(url)
		if (media && (!kind || media.kind === kind)) return media
	}
	return null
}

export function awardCategoryMediaKind(category: {
	slug: string
	title: string
}): AwardMediaKind | null {
	const value = `${category.slug} ${category.title}`.toLowerCase()
	if (/clip|клип/.test(value)) return 'twitch'
	if (/video|видео|видос/.test(value)) return 'youtube'
	return null
}

export function youtubeThumbnail(id: string, quality = 'hqdefault') {
	return `https://i.ytimg.com/vi/${id}/${quality}.jpg`
}
