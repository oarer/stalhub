'use client'

import { Icon } from '@iconify/react'
import Image from 'next/image'
import { forwardRef } from 'react'
import { mtsExtended } from '@/app/fonts'
import Avatar from '@/components/app-ui/user-avatar'
import Username from '@/components/domain/user/Username'
import { Tooltip } from '@/components/ui'
import type { UserBadge } from '@/entities/user'
import type { UserCardProps } from '@/features/me/model/me.types'
import { BgVariantSelector } from '@/features/me/ui/components/BgSelector'
import { resolveImageUrl } from '@/lib/imageUrl'
import { cn } from '@/shared/lib/cn'

export default forwardRef<HTMLDivElement, UserCardProps>(function UserCard(
	{ user, cardBackground, cardColor, onCardChange, className, ...props },
	ref
) {
	return (
		<div
			{...props}
			className={cn(
				'smooth bg-card border-border/70 relative flex flex-col gap-2 overflow-hidden rounded-3xl border px-5 py-6',
				className
			)}
			ref={ref}
		>
			{onCardChange && (
				<div className="absolute top-2.5 right-5 z-20">
					<BgVariantSelector
						color={cardColor}
						mutate={onCardChange}
						variant={cardBackground}
					/>
				</div>
			)}
			{cardBackground === 'AVATAR' && (
				<>
					<Image
						alt={user.name ?? ''}
						className="absolute inset-0 scale-105 object-cover blur-sm"
						fill
						src={`${process.env.NEXT_PUBLIC_API}/api/v1/users/avatar/${user.id}`}
						unoptimized
					/>
					<div className="absolute inset-0 bg-black/40" />
				</>
			)}
			{cardBackground === 'COLOR' && (
				<div
					className="absolute inset-0"
					style={{ backgroundColor: cardColor }}
				/>
			)}

			<div className="relative z-10 flex flex-col gap-4">
				<div className="flex flex-col gap-1.5">
					<div className="relative size-26">
						<Avatar fill id={user.id} username={user.username} />
					</div>

					<h2
						className={`${mtsExtended.className} truncate overflow-visible text-xl leading-none`}
					>
						<Username
							badges={user.badges}
							roles={'roles' in user ? user.roles : undefined}
						>
							{user.name}
						</Username>
					</h2>

					{user.name && (
						<span className="text-foreground leading-none">
							<Username
								plain
								roles={'roles' in user ? user.roles : undefined}
								username={user.username}
							/>
						</span>
					)}
				</div>

				<div className="flex flex-col gap-2">
					{user.badges.length > 0 && (
						<div className="bg-card/50 flex w-fit items-center gap-2 rounded-xl border border-white/6 p-1 backdrop-blur-sm">
							{user.badges.map((badge: UserBadge) => (
								<Tooltip.Root key={badge.id}>
									<Tooltip.Trigger asChild>
										<button
											className="bg-primary flex size-6 items-center justify-center rounded-sm"
											style={{ background: badge.color }}
										>
											{badge.icon ? (
												<Icon
													className="size-5 text-neutral-950"
													icon={badge.icon}
												/>
											) : badge.image ? (
												<Image
													alt={badge.name}
													height={20}
													src={
														resolveImageUrl(
															badge.image
														) ?? ''
													}
													width={20}
												/>
											) : null}
										</button>
									</Tooltip.Trigger>

									<Tooltip.Content>
										{badge.name}
									</Tooltip.Content>
								</Tooltip.Root>
							))}
						</div>
					)}
					<p className="bg-card/80 text-card-foreground w-fit rounded-lg border border-white/6 px-2 py-1.5 font-mono text-[0.625rem] leading-none">
						ID: {user.id}
					</p>
				</div>
			</div>
		</div>
	)
})
