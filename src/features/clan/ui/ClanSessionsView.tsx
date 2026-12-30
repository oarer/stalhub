'use client'

import { Icon } from '@iconify/react'
import { useQuery, useSuspenseQuery } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { useMemo, useState } from 'react'
import { Button } from '@/components/app-ui/button'
import { Card } from '@/components/app-ui/card'
import { PageHeader } from '@/components/app-ui/page-header'
import { Skeleton } from '@/components/ui'
import { clanQueries } from '@/entities/clan'
import type { StageType, UserClanProfile } from '@/types/clan/clan.type'
import { STAGE_TYPES } from '@/widgets/clan-session'
import { SessionRow } from './components/sessions/SessionRow'
import { UploadScreenshotModal } from './components/sessions/UploadScreenshotModal'
import { useScreenshotUpload } from './hooks/useScreenshotUpload'

type SessionFilter = 'ALL' | StageType

export default function ClanSessionsView() {
	const { data: profile } = useSuspenseQuery(clanQueries.getMe())
	const clanId = profile?.clan?.id
	if (!clanId) return null
	return <ClanSessionsContent clanId={clanId} profile={profile} />
}

function ClanSessionsContent({
	clanId,
	profile,
}: {
	clanId: string
	profile: UserClanProfile
}) {
	const t = useTranslations()
	const {
		data: sessions,
		isLoading,
		isFetching,
	} = useQuery(clanQueries.getSessions(clanId))
	const {
		uploadOpen,
		uploadType,
		uploadStage,
		uploadDate,
		uploadFiles,
		uploading,
		detected,
		setUploadDate,
		setUploadFiles,
		setUploadStage,
		handleUploadOpenChange,
		handleTypeChange,
		invalidateSessions,
		uploadMutation,
	} = useScreenshotUpload(profile)

	const [filter, setFilter] = useState<SessionFilter>('ALL')

	const filteredSessions = useMemo(() => {
		if (!sessions) return []
		return filter === 'ALL'
			? sessions
			: sessions.filter((s) => s.type === filter)
	}, [sessions, filter])

	return (
		<div className="flex min-w-0 flex-col gap-7">
			<PageHeader
				actions={
					<>
						{isFetching && (
							<Icon
								className="text-muted-foreground animate-spin text-base"
								icon="lucide:loader-circle"
							/>
						)}
						<UploadScreenshotModal
							detected={detected}
							onDateChange={setUploadDate}
							onFilesChange={setUploadFiles}
							onOpenChange={handleUploadOpenChange}
							onStageChange={setUploadStage}
							onTypeChange={handleTypeChange}
							onUpload={() =>
								uploadFiles &&
								uploadMutation.mutate(uploadFiles)
							}
							open={uploadOpen}
							uploadDate={uploadDate}
							uploadFiles={uploadFiles}
							uploading={uploading || uploadMutation.isPending}
							uploadStage={uploadStage}
							uploadType={uploadType}
						/>
					</>
				}
				crumbs={[
					{ label: t('me.nav.home'), href: '/me' },
					{ label: t('me.nav.clan'), href: '/me/clan' },
					{ label: t('me.nav.sessions') },
				]}
				title={t('clan.sessions.title')}
			/>

			{isLoading ? (
				<div className="flex flex-col gap-2">
					{[...Array(3)].map((_, i) => (
						<Skeleton className="h-24 w-full" key={i} />
					))}
				</div>
			) : (
				<div className="flex flex-col gap-4">
					<div className="flex flex-wrap items-center gap-2">
						<Button
							key="all"
							onClick={() => setFilter('ALL')}
							size="sm"
							variant={filter === 'ALL' ? 'primary' : 'ghost'}
						>
							{t('clan.filters.ALL')}
						</Button>
						{STAGE_TYPES.map((stageType) => (
							<Button
								className="gap-2"
								key={stageType.value}
								onClick={() =>
									setFilter(stageType.value as SessionFilter)
								}
								size="sm"
								variant={
									filter === stageType.value
										? 'primary'
										: 'ghost'
								}
							>
								<Icon
									className="text-base"
									icon={stageType.icon}
								/>
								{t(stageType.label)}
							</Button>
						))}
					</div>

					{!sessions || sessions.length === 0 ? (
						<Card.Root className="flex flex-col items-center gap-2 py-8 text-center">
							<Icon
								className="text-muted-foreground text-4xl"
								icon="lucide:swords"
							/>
							<h3 className="text-[0.8125rem] text-white">
								{t('clan.common.noGames')}
							</h3>
							<p className="text-muted-foreground font-mono text-[0.625rem] leading-relaxed">
								{t('clan.sessions.noGamesDesc')}
							</p>
						</Card.Root>
					) : filteredSessions.length === 0 ? (
						<Card.Root className="flex flex-col items-center gap-2 py-8 text-center">
							<Icon
								className="text-muted-foreground text-4xl"
								icon="lucide:filter-x"
							/>
							<h3 className="text-[0.8125rem] text-white">
								{t('clan.common.noGames')}
							</h3>
						</Card.Root>
					) : (
						filteredSessions.map((session) => (
							<SessionRow
								key={session.id}
								onUpload={invalidateSessions}
								session={session}
							/>
						))
					)}
				</div>
			)}
		</div>
	)
}
