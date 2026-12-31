'use client'

import { useQuery } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { useMemo } from 'react'
import {
	getGroupItems,
	NAV_STRUCTURE,
	type NavItem,
} from '@/constants/nav.const'
import { commissionQueries } from '@/entities/commission'
import { userQueries } from '@/entities/user'
import { filterTabsByRoles, tabGroups } from '@/features/me'
import type { Space, SpaceItem } from './types'

export function isExternalHref(href: string) {
	return href.startsWith('http://') || href.startsWith('https://')
}

export function isHrefActive(pathname: string, href: string) {
	if (isExternalHref(href)) return false
	return href === '/'
		? pathname === '/'
		: pathname === href || pathname.startsWith(`${href}/`)
}

function collectSpaceItems(
	items: NavItem[],
	group: string,
	t: ReturnType<typeof useTranslations>,
	acc: SpaceItem[],
	seen: Set<string>
) {
	for (const item of items) {
		if (
			item.href &&
			!item.disabled &&
			!seen.has(item.href) &&
			!isExternalHref(item.href)
		) {
			seen.add(item.href)
			acc.push({
				id: item.href,
				label: t(item.labelKey),
				icon: item.icon,
				href: item.href,
				group,
				external: isExternalHref(item.href),
				scope: 'main',
			})
		}
		if (item.submenu) collectSpaceItems(item.submenu, group, t, acc, seen)
	}
}

export function useSpaceItems() {
	const t = useTranslations()
	const { data: user } = useQuery(userQueries.getMe())
	const { data: capabilities } = useQuery(
		commissionQueries.capabilities(user?.id)
	)
	const roles = user?.roles

	return useMemo(() => {
		const items: SpaceItem[] = []
		const seen = new Set<string>()

		for (const group of NAV_STRUCTURE) {
			collectSpaceItems(getGroupItems(group), group.key, t, items, seen)
		}

		const profileSeen = new Set<string>()
		for (const group of filterTabsByRoles(
			tabGroups,
			roles ?? [],
			capabilities
		)) {
			for (const tab of group.items) {
				if (profileSeen.has(tab.href)) continue
				profileSeen.add(tab.href)
				items.push({
					id: tab.href,
					label: t(tab.title),
					icon: tab.icon,
					href: tab.href,
					group: group.label ?? 'profile',
					external: false,
					scope: 'profile',
				})
			}
		}

		return items
	}, [t, roles, capabilities])
}

export function useSpaceNavItems(
	spaceItems: SpaceItem[],
	space: Space,
	profile: boolean
) {
	const ids = profile ? space.profileItems : space.items

	return useMemo(() => {
		const scope = profile ? 'profile' : 'main'
		const scopeItems = spaceItems.filter((item) => item.scope === scope)
		return scopeItems.filter((item) => ids.includes(item.id))
	}, [spaceItems, ids, profile])
}

export function getActiveSpaceItemId(pathname: string, items: SpaceItem[]) {
	return (
		[...items]
			.filter((item) => isHrefActive(pathname, item.href))
			.sort((a, b) => b.href.length - a.href.length)[0]?.id ?? ''
	)
}
