'use client'

import { Icon } from '@iconify/react'
import Image from 'next/image'
import { mtsExtended } from '@/app/fonts'
import Avatar from '@/components/app-ui/user-avatar'
import Username from '@/components/domain/user/Username'
import { Tooltip } from '@/components/ui'
import type { User, UserBadge } from '@/entities/user'
import MeBanner from '@/features/me/ui/components/MeBanner'
import MeGreeting from '@/features/me/ui/components/MeGreeting'
import { resolveImageUrl } from '@/lib/imageUrl'

export default function MeProfileHeader({ user }: { user: User }) {
	const customization = user.customization
	const bannerMode = customization?.banner_mode ?? 'NONE'
	const bannerType = customization?.banner_type ?? 'HEADER'
	const bannerColor = customization?.banner_color ?? '#000000'
	const bannerImage = customization?.banner_image ?? null
	const cardBackground = customization?.card_background ?? 'NONE'
	const cardColor = customization?.card_color ?? '#000000'

	return (
		<>
			{bannerType === 'BACKGROUND' && (
				<MeBanner
					bannerColor={bannerColor}
					bannerImage={bannerImage}
					bannerMode={bannerMode}
					bannerType={bannerType}
				/>
			)}

			<div className="smooth border-border/70 bg-card relative overflow-hidden rounded-2xl border sm:rounded-3xl">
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
				{bannerType === 'HEADER' && (
					<MeBanner
						bannerColor={bannerColor}
						bannerImage={bannerImage}
						bannerMode={bannerMode}
						bannerType={bannerType}
						className="absolute inset-0"
						embedded
					/>
				)}

				<div className="relative flex flex-col gap-3 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-5 sm:px-6 sm:py-10">
					<div className="relative z-10 flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
						<div className="border-border/70 relative hidden size-14 shrink-0 overflow-hidden rounded-xl border sm:block sm:size-20 sm:rounded-2xl">
							<Avatar
								fill
								id={user.id}
								username={user.username}
							/>
						</div>

						<div className="flex min-w-0 flex-1 flex-col gap-1 sm:gap-1.5">
							<h2
								className={`${mtsExtended.className} wrap-break-words max-w-full leading-tight whitespace-normal text-white sm:text-2xl sm:leading-none`}
							>
								<MeGreeting />
								<Username
									badges={user.badges}
									className="text-primary"
									roles={user.roles}
								>
									{user.name ?? user.username}
								</Username>
								!
							</h2>
							{user.name && (
								<Username
									className="text-foreground/70 wrap-break-words max-w-full leading-tight whitespace-normal sm:leading-none"
									plain
									roles={user.roles}
									username={user.username}
								/>
							)}
							<span className="bg-card/80 text-card-foreground w-fit max-w-full rounded-lg border border-white/6 px-2 py-1.5 font-mono text-[0.625rem] leading-none backdrop-blur-sm">
								ID: {user.id}
							</span>
						</div>
					</div>

					<div className="z-10 flex w-full min-w-0 flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
						{user.badges.length > 0 && (
							<div className="bg-card/50 flex w-fit max-w-full flex-wrap items-center gap-1.5 rounded-xl border border-white/6 p-1 backdrop-blur-sm sm:gap-2">
								{user.badges.map((badge: UserBadge) => (
									<Tooltip.Root key={badge.id}>
										<Tooltip.Trigger asChild>
											<button
												className="bg-primary flex size-5 shrink-0 items-center justify-center rounded-sm sm:size-6"
												style={{
													background: badge.color,
												}}
											>
												{badge.icon ? (
													<Icon
														className="size-4 text-neutral-950 sm:size-5"
														icon={badge.icon}
													/>
												) : badge.image ? (
													<Image
														alt={badge.name}
														className="size-4 sm:size-5"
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
					</div>
				</div>
			</div>
		</>
	)
}
