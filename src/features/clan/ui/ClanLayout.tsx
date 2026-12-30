'use client'

import { Icon } from '@iconify/react'
import { useMutation, useQuery, useSuspenseQuery } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/app-ui/button'
import { Card } from '@/components/app-ui/card'
import DropdownMenu from '@/components/app-ui/dropdown-menu'
import { Skeleton, toast } from '@/components/ui'
import { clanQueries, clanService } from '@/entities/clan'
import { exboQueries } from '@/entities/exbo'
import { getQueryClient } from '@/providers/QueryProvider'
import { Regions } from '@/types/api.type'
import type { MyClanProfile, UserClanProfile } from '@/types/clan/clan.type'
import { ClanStatsDemo } from './components/demo/ClanStatsDemo'

export default function ClanLayout({
	children,
}: {
	children: React.ReactNode
}) {
	const router = useRouter()
	const t = useTranslations()
	const {
		data: profile,
		isLoading,
		error,
	} = useSuspenseQuery(clanQueries.getMe())
	const { data: myClans } = useSuspenseQuery(clanQueries.getMyClans())
	const { data: characters } = useQuery({
		...exboQueries.getCharacters(
			(profile?.clan?.region as Regions) ?? Regions.RU
		),
		enabled: Boolean(profile?.clan && profile.clan.status === 'FROZEN'),
	})
	const queryClient = getQueryClient()

	const registerMutation = useMutation({
		mutationFn: () => clanService.register(),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['clan', 'me'] })
			toast.success(t('clan.layout.activated'))
		},
		onError: () => {
			toast.error(t('clan.layout.activateError'))
		},
	})

	const switchMutation = useMutation({
		mutationFn: (clan_id: string) => clanService.switchClan(clan_id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['clan', 'me'] })
			queryClient.invalidateQueries({ queryKey: ['clan', 'my-clans'] })
		},
		onError: () => {
			toast.error(t('clan.layout.switchError'))
		},
	})

	if (isLoading) {
		return (
			<div className="flex min-w-0 flex-col gap-7">
				<Skeleton className="h-24 w-full" />
				<Skeleton className="h-96 w-full" />
			</div>
		)
	}

	if (error || !profile) {
		return (
			<div className="flex min-w-0 flex-col gap-7">
				<Card.Root className="flex flex-col items-center gap-4 py-8 text-center">
					<span className="border-border/70 text-muted-foreground flex size-12 shrink-0 items-center justify-center rounded-xl border bg-white/2">
						<Icon className="text-xl" icon="lucide:users" />
					</span>
					<h1 className="text-[0.8125rem] text-white">
						{t('clan.layout.notLinked.title')}
					</h1>
					<p className="text-muted-foreground font-mono text-[0.625rem] leading-relaxed">
						{t('clan.layout.notLinked.desc')}
					</p>
					<Button
						className="w-full"
						onClick={() => router.push('/me/settings')}
					>
						{t('clan.layout.notLinked.settings')}
					</Button>
				</Card.Root>
				<ClanStatsDemo />
			</div>
		)
	}

	if (!profile.clan) {
		return (
			<div className="flex min-w-0 flex-col gap-7">
				<Card.Root className="flex flex-col items-center gap-4 py-8 text-center">
					<span className="border-border/70 text-muted-foreground flex size-12 shrink-0 items-center justify-center rounded-xl border bg-white/2">
						<Icon className="text-xl" icon="lucide:users" />
					</span>
					<h1 className="text-[0.8125rem] text-white">
						{t('clan.layout.notFound.title')}
					</h1>
					<p className="text-muted-foreground font-mono text-[0.625rem] leading-relaxed whitespace-pre-line">
						{t('clan.layout.notFound.desc')}
					</p>
				</Card.Root>
				<ClanStatsDemo />
			</div>
		)
	}

	if (profile.clan.blocked) {
		return (
			<div className="flex min-w-0 flex-col gap-7">
				<ClanSelector
					myClans={myClans}
					profile={profile}
					switchMutation={switchMutation}
				/>
				<Card.Root className="flex flex-col items-center gap-4 py-8 text-center">
					<span className="border-destructive/40 text-destructive flex size-12 shrink-0 items-center justify-center rounded-xl border bg-white/2">
						<Icon className="text-xl" icon="lucide:shield-ban" />
					</span>

					<h1 className="text-destructive text-[0.8125rem]">
						{t('clan.layout.blocked.title')}
					</h1>

					<p className="text-muted-foreground font-mono text-[0.625rem] leading-relaxed whitespace-pre">
						{t('clan.layout.blocked.desc')}
					</p>

					{profile.clan.block_reason && (
						<p className="text-muted-foreground text-[0.6875rem] font-semibold tracking-[0.18em] uppercase">
							{t('clan.layout.blocked.reason')}:{' '}
							{profile.clan.block_reason}
						</p>
					)}
				</Card.Root>
			</div>
		)
	}

	if (profile.clan.status === 'FROZEN') {
		const isLeader =
			characters?.some(
				(c) =>
					c.username.toLowerCase() ===
					profile.clan?.leader.toLowerCase()
			) ?? false

		if (!isLeader) {
			return (
				<div className="flex min-w-0 flex-col gap-7">
					<ClanSelector
						myClans={myClans}
						profile={profile}
						switchMutation={switchMutation}
					/>
					<Card.Root className="flex flex-col items-center gap-4 py-8 text-center">
						<span className="border-border/70 text-muted-foreground flex size-12 shrink-0 items-center justify-center rounded-xl border bg-white/2">
							<Icon className="text-xl" icon="lucide:snowflake" />
						</span>
						<h1 className="text-[0.8125rem] text-white">
							{t.rich('clan.layout.frozen.titleMember', {
								name: profile.clan.name,
								span: (chunks) => (
									<span className="text-primary">
										{chunks}
									</span>
								),
								tag: profile.clan.tag,
							})}
						</h1>
						<p className="text-muted-foreground font-mono text-[0.625rem] leading-relaxed whitespace-pre-line">
							{t('clan.layout.frozen.descMember')}
						</p>
					</Card.Root>
					<ClanStatsDemo />
				</div>
			)
		}

		return (
			<div className="flex min-w-0 flex-col gap-7">
				<ClanSelector
					myClans={myClans}
					profile={profile}
					switchMutation={switchMutation}
				/>
				<Card.Root className="flex flex-col items-center gap-4 py-8 text-center">
					<span className="border-border/70 text-muted-foreground flex size-12 shrink-0 items-center justify-center rounded-xl border bg-white/2">
						<Icon className="text-xl" icon="lucide:crown" />
					</span>
					<h1 className="text-[0.8125rem] text-white">
						{t.rich('clan.layout.frozen.title', {
							name: profile.clan.name,
							span: (chunks) => (
								<span className="text-primary">{chunks}</span>
							),
							tag: profile.clan.tag,
						})}
					</h1>
					<p className="text-muted-foreground font-mono text-[0.625rem] leading-relaxed whitespace-pre-line">
						{t('clan.layout.frozen.desc')}
					</p>
					<Button
						className="w-full"
						loading={registerMutation.isPending}
						onClick={() => registerMutation.mutate()}
						variant="primary"
					>
						{t('clan.layout.frozen.activate')}
					</Button>
				</Card.Root>
			</div>
		)
	}

	return (
		<div className="flex min-w-0 flex-col gap-4">
			<ClanSelector
				myClans={myClans}
				profile={profile}
				switchMutation={switchMutation}
			/>
			{children}
		</div>
	)
}

function ClanSelector({
	myClans,
	profile,
	switchMutation,
}: {
	myClans: MyClanProfile[] | undefined
	profile: UserClanProfile
	switchMutation: ReturnType<typeof useMutation<void, Error, string>>
}) {
	if ((myClans?.length ?? 0) <= 1) return null
	if (!profile.clan) return null

	return (
		<DropdownMenu
			className={`font-mono text-sm`}
			items={(myClans ?? []).map((c) => ({
				key: c.clan_id,
				content: (
					<div
						className="flex w-full cursor-pointer items-center justify-between gap-2 px-2 py-1"
						onClick={() => {
							if (c.clan_id !== profile.clan_id) {
								switchMutation.mutate(c.clan_id)
							}
						}}
					>
						<span className="text-sm">
							[{c.clan.tag}] {c.clan.name}
						</span>
						{c.clan_id === profile.clan_id && (
							<Icon className="text-lg" icon="lucide:check" />
						)}
					</div>
				),
			}))}
			title={`[${profile.clan.tag}] ${profile.clan.name}`}
		/>
	)
}
