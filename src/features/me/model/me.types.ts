import type { PublicUser, UpdateUserSettingsDto, User } from '@/entities/user'

export interface LinkTab {
	title: string
	href: string
	children?: LinkTab[]
	badge?: number
}

interface Tab {
	title: string
	href: string
	icon: string
	capability?: 'author' | 'arbitrate'
}

export interface TabGroup {
	label?: string
	items: Tab[]
}

export const tabGroups: TabGroup[] = [
	{
		items: [
			{ title: 'me.nav.home', href: '/me', icon: 'lucide:home' },
			{
				title: 'commissions.orders',
				href: '/me/commissions',
				icon: 'lucide:paintbrush',
			},
			{
				title: 'me.nav.analytics',
				href: '/me/analytics',
				icon: 'lucide:bar-chart-3',
			},
		],
	},
	{
		label: 'me.nav.clan',
		items: [
			{
				title: 'me.nav.dashboard',
				href: '/me/clan',
				icon: 'lucide:users',
			},
			{
				title: 'me.nav.members',
				href: '/me/clan/members',
				icon: 'lucide:user-round',
			},
			{
				title: 'me.nav.sessions',
				href: '/me/clan/sessions',
				icon: 'lucide:swords',
			},
			{
				title: 'me.nav.attendance',
				href: '/me/clan/attendance',
				icon: 'lucide:calendar-check-2',
			},
			{
				title: 'me.nav.stats',
				href: '/me/clan/stats',
				icon: 'lucide:bar-chart-3',
			},
			{
				title: 'me.nav.grenades',
				href: '/me/clan/grenades',
				icon: 'lucide:bomb',
			},
			{
				title: 'me.nav.orders',
				href: '/me/clan/orders',
				icon: 'lucide:clipboard-list',
			},
			{
				title: 'me.nav.squads',
				href: '/me/clan/squads',
				icon: 'lucide:group',
			},
			{
				title: 'me.nav.gold',
				href: '/me/clan/gold',
				icon: 'lucide:coins',
			},
			{
				title: 'me.nav.invites',
				href: '/me/clan/invites',
				icon: 'lucide:ticket',
			},
			{
				title: 'me.nav.settings',
				href: '/me/clan/settings',
				icon: 'lucide:settings',
			},
		],
	},
	{
		label: 'me.nav.content',
		items: [
			{
				title: 'me.nav.articles',
				href: '/me/articles',
				icon: 'lucide:book-open',
			},
			{
				title: 'me.nav.builds',
				href: '/me/builds',
				icon: 'lucide:box',
			},
			{
				title: 'me.nav.arts',
				href: '/me/arts',
				icon: 'lucide:palette',
			},
			{
				title: 'commissions.studio',
				href: '/me/arts/studio',
				icon: 'lucide:paintbrush',
				capability: 'author',
			},
			{
				title: 'me.nav.tierlists',
				href: '/me/tierlists',
				icon: 'lucide:trophy',
			},
			{
				title: 'me.nav.stars',
				href: '/me/stars',
				icon: 'lucide:star',
			},
		],
	},
	{
		label: 'me.nav.system',
		items: [
			{
				title: 'me.nav.notifications',
				href: '/me/notifications',
				icon: 'lucide:bell',
			},
			{
				title: 'me.nav.settings',
				href: '/me/settings',
				icon: 'lucide:settings',
			},
		],
	},
]

export const canAccessArtTab = (roles: { name: string }[]) =>
	roles.some(
		(r) => r.name === 'author' || r.name === 'admin' || r.name === 'owner'
	)

export type CommissionCapabilities = {
	author?: boolean
	arbitrate?: boolean
} | null

export const filterTabsByRoles = (
	groups: TabGroup[],
	roles: { name: string }[],
	capabilities?: CommissionCapabilities
): TabGroup[] => {
	const showArts = canAccessArtTab(roles)
	return groups
		.map((group) => ({
			...group,
			items: group.items.filter(
				(tab) =>
					!(tab.href === '/me/arts' && !showArts) &&
					!(tab.capability && !capabilities?.[tab.capability])
			),
		}))
		.filter((group) => group.items.length > 0)
}

export const getNavTabs = (
	unreadCount: number | null | undefined,
	translate: (key: string) => string,
	roles: { name: string }[],
	capabilities?: CommissionCapabilities
): LinkTab[] =>
	filterTabsByRoles(tabGroups, roles, capabilities).map((group) => {
		const items = group.items.map((tab) => ({
			title: translate(tab.title),
			href: tab.href,
			badge:
				tab.href === '/me/notifications' && unreadCount
					? unreadCount
					: undefined,
		}))
		return {
			title: group.label ? translate(group.label) : items[0].title,
			href: group.items[0].href,
			...(items.length > 1 ? { children: items } : {}),
		}
	})

export interface UserCardProps extends React.ComponentPropsWithoutRef<'div'> {
	user: User | PublicUser
	cardBackground: NonNullable<User['customization']['card_background']>
	cardColor: string
	onCardChange?: (data: UpdateUserSettingsDto) => void
}
export interface NavTabsProps {
	pathname: string
	unreadCount: number | null | undefined
	roles: { name: string }[]
	onTabClick?: () => void
}
export interface MeLayoutProps {
	children: React.ReactNode
	user: User
	unreadCount: number | null | undefined
	pathname: string
	onCardChange: (data: UpdateUserSettingsDto) => void
}
