interface SocialLink {
	href: string
	icon: string
}

export interface AboutMember {
	name: string
	description: string
	links?: SocialLink[]
}

export interface LinkItem {
	label: string
	href: string
	icon: string
	description: string
}

export interface LinksSectionProps {
	contactLinks: LinkItem[]
	supportLinks: LinkItem[]
}
