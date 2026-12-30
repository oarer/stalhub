'use client'

import { Icon } from '@iconify/react'

import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { Badge } from '@/components/app-ui/badge'
import { Card } from '@/components/app-ui/card'
import Avatar from '@/components/app-ui/user-avatar'
import HoverUserCard from '@/components/domain/user/HoverUserCard'
import Username from '@/components/domain/user/Username'
import { Skeleton } from '@/components/ui'
import type { ClanMember } from '@/types/clan/clan.type'
import { RANK_COLORS } from '../../clan.const'

interface MemberListProps {
	members: ClanMember[]
	isLoading: boolean
}

export function MemberList({ members, isLoading }: MemberListProps) {
	const t = useTranslations()

	return (
		<Card.Root className="flex flex-col gap-4 p-5 sm:p-7">
			<div className="flex items-center gap-3">
				<span className="border-border/70 text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-xl border bg-white/2">
					<Icon className="text-base" icon="lucide:users" />
				</span>
				<h2 className="text-[0.8125rem] text-white">
					{t('clan.members.title')}
				</h2>
			</div>
			{isLoading ? (
				<div className="flex flex-col gap-2">
					{[...Array(3)].map((_, i) => (
						<Skeleton className="h-10 w-full" key={i} />
					))}
				</div>
			) : (
				<div className="flex flex-col">
					{members.slice(0, 10).map((member) => (
						<div
							className="flex items-center justify-between border-b border-white/6 py-3 last:border-b-0"
							key={member.id}
						>
							<div className="flex items-center gap-3">
								{member.user ? (
									<Avatar
										height={32}
										id={member.user.id}
										username={member.user.username}
										width={32}
									/>
								) : (
									<div className="border-border/70 flex size-8 items-center justify-center rounded-full border bg-white/2 text-xs">
										{member.name.charAt(0).toUpperCase()}
									</div>
								)}
								<div>
									<p className="text-sm">{member.name}</p>
									{member.user && (
										<HoverUserCard id={member.user.id}>
											<Link
												className="text-foreground font-mono text-xs"
												href={`/users/${member.user.id}`}
											>
												<Username user={member.user} />
											</Link>
										</HoverUserCard>
									)}
								</div>
							</div>
							<Badge
								className={RANK_COLORS[member.rank] ?? ''}
								variant="secondary"
							>
								{t(`player.rank.${member.rank}`)}
							</Badge>
						</div>
					))}
					{members.length > 10 && (
						<p
							className={`text-foreground mt-2 text-center font-mono text-xs`}
						>
							{t('clan.members.more', {
								count: members.length - 10,
							})}
						</p>
					)}
				</div>
			)}
		</Card.Root>
	)
}
