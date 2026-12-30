'use client'

import { Icon } from '@iconify/react'
import {
	useQuery,
	useQueryClient,
	useSuspenseQuery,
} from '@tanstack/react-query'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { Button } from '@/components/app-ui/button'
import { Card } from '@/components/app-ui/card'
import Input from '@/components/app-ui/input'
import { PageHeader } from '@/components/app-ui/page-header'
import { Modal, Skeleton, Tabs, toast } from '@/components/ui'
import { exboQueries } from '@/entities/exbo'
import { personalQueries, personalService } from '@/entities/personal'
import { Regions } from '@/types/api.type'
import { usePersonalLabels } from './hooks/usePersonalLabels'
import { MetricSelect } from './MetricSelect'
import { PersonalSessions } from './PersonalSessions'
import { StageSummaryCard } from './StageSummaryCard'
import { type ChartMode, StatChart } from './StatChart'
import {
	buildDerivedSeries,
	formatDelta,
	formatStatValue,
	OVERVIEW_STATS,
	type SeriesPoint,
	toNumber,
} from './statMeta'

const subscribeToNothing = () => () => undefined

function apiError(e: unknown, fallback: string): string {
	if (typeof e === 'object' && e !== null && 'response' in e) {
		const r = (e as { response?: { data?: { error?: string } } }).response
		if (r?.data?.error) return r.data.error
	}
	return e instanceof Error ? e.message : fallback
}

export default function PersonalAnalyticsView() {
	const qc = useQueryClient()
	const t = useTranslations()
	const { data: profile } = useSuspenseQuery(personalQueries.getMe())

	return (
		<div className="flex min-w-0 flex-col gap-7">
			<PageHeader
				crumbs={[
					{ label: t('me.nav.home'), href: '/me' },
					{ label: t('me.nav.analytics') },
				]}
				title={t('me.nav.analytics')}
			/>
			{!profile ? (
				<LinkCharacter
					onLinked={() =>
						qc.invalidateQueries({ queryKey: ['personal'] })
					}
				/>
			) : (
				<AnalyticsContent
					key={profile.character_name}
					onChanged={() =>
						qc.invalidateQueries({ queryKey: ['personal'] })
					}
				/>
			)}
		</div>
	)
}

function LinkCharacter({ onLinked }: { onLinked: () => void }) {
	const t = useTranslations('personal')
	const [region, setRegion] = useState<Regions>(Regions.RU)
	const [name, setName] = useState('')
	const [busy, setBusy] = useState(false)
	const { data: characters } = useQuery(exboQueries.getCharacters(region))

	const submit = async (character: string) => {
		if (!character.trim()) return
		setBusy(true)
		try {
			await personalService.link(region, character.trim())
			toast.success(t('linked'))
			onLinked()
		} catch (e) {
			toast.error(apiError(e, t('linkError')))
		} finally {
			setBusy(false)
		}
	}

	return (
		<Card.Root className="flex flex-col gap-5">
			<div className="flex items-start gap-3.5">
				<span className="border-border/70 text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-xl border bg-white/2">
					<Icon
						className="text-base"
						icon="lucide:user-round-search"
					/>
				</span>
				<div className="flex min-w-0 flex-col gap-1">
					<h2 className="text-[0.8125rem] text-white">
						{t('title')}
					</h2>
					<p className="text-muted-foreground font-mono text-[0.625rem] leading-relaxed">
						{t('linkHint')}
					</p>
				</div>
			</div>
			<div className="flex flex-wrap gap-2">
				{([Regions.RU, Regions.EU, Regions.NA] as Regions[]).map(
					(r) => (
						<Button
							key={r}
							onClick={() => setRegion(r)}
							size="sm"
							variant={region === r ? 'primary' : 'outline'}
						>
							{r}
						</Button>
					)
				)}
			</div>
			{characters && characters.length > 0 && (
				<div className="flex flex-col">
					<p className="text-muted-foreground pb-2 font-mono text-[0.625rem]">
						{t('yourCharacters')}
					</p>
					{characters.map((c) => (
						<button
							className="border-border/70 flex cursor-pointer items-center justify-between border-b py-3 text-left text-[0.75rem] text-white/90 transition-colors last:border-b-0 hover:bg-white/5"
							disabled={busy}
							key={c.uuid}
							onClick={() => submit(c.username)}
							type="button"
						>
							<span>{c.username}</span>
							<span className="text-muted-foreground font-mono text-[0.625rem]">
								{t('track')}
							</span>
						</button>
					))}
				</div>
			)}
			<div className="flex gap-2">
				<Input
					onChange={(e) => setName(e.target.value)}
					placeholder={t('characterPlaceholder')}
					value={name}
				/>
				<Button
					disabled={busy || !name.trim()}
					onClick={() => submit(name)}
				>
					{t('linkAction')}
				</Button>
			</div>
		</Card.Root>
	)
}

function AnalyticsContent({ onChanged }: { onChanged: () => void }) {
	const t = useTranslations('personal')
	const { statLabel, locale } = usePersonalLabels()
	const qc = useQueryClient()
	const { data: profile } = useSuspenseQuery(personalQueries.getMe())
	const { data: summary, isLoading } = useSuspenseQuery(
		personalQueries.getSummary()
	)
	const { data: stageStats } = useSuspenseQuery(
		personalQueries.getStageStats()
	)
	const [statId, setStatId] = useState<string>('kil')
	const [mode, setMode] = useState<ChartMode>('absolute')
	const [tab, setTab] = useState('overview')
	const [busy, setBusy] = useState(false)
	const [visibilityBusy, setVisibilityBusy] = useState(false)
	const [unlinkOpen, setUnlinkOpen] = useState(false)
	const [unlinkBusy, setUnlinkBusy] = useState(false)

	const rawSeries: Record<string, SeriesPoint[]> = useMemo(() => {
		const out: Record<string, SeriesPoint[]> = {}
		for (const [id, pts] of Object.entries(summary?.series ?? {})) {
			out[id] = pts.map((p) => ({ t: p.t, v: toNumber(p.v) }))
		}
		return out
	}, [summary])

	const derived = useMemo(() => buildDerivedSeries(rawSeries), [rawSeries])
	const series: Record<string, SeriesPoint[]> = useMemo(
		() => ({ ...rawSeries, ...derived }),
		[rawSeries, derived]
	)

	const statIds = useMemo(() => Object.keys(series).sort(), [series])
	const derivedIds = useMemo(() => new Set(Object.keys(derived)), [derived])

	const lastValues = useMemo(() => {
		const map = new Map<string, number>()
		const last = summary?.last
		for (const s of last?.stats ?? []) {
			if (typeof s.value === 'number') map.set(s.id, s.value)
		}

		const kil = map.get('kil') ?? 0
		const dea = map.get('dea') ?? 0
		map.set('kd', dea > 0 ? kil / dea : kil)
		const fir = map.get('sho-fir') ?? 0
		const hit = map.get('sho-hit') ?? 0
		const hea = map.get('sho-hea') ?? 0
		map.set('accuracy', fir > 0 ? hit / fir : 0)
		map.set('hs-rate', hit > 0 ? hea / hit : 0)
		return map
	}, [summary])

	const totalDeltas = useMemo(() => {
		const map = new Map<string, number>(
			Object.entries(summary?.deltas ?? {}).map(([k, v]) => [
				k,
				Number(v),
			])
		)

		for (const id of ['kd', 'accuracy', 'hs-rate']) {
			const pts = series[id]
			if (pts && pts.length >= 2)
				map.set(id, pts[pts.length - 1]?.v - pts[0]?.v)
		}
		return map
	}, [summary, series])

	const origin = useSyncExternalStore(
		subscribeToNothing,
		() => window.location.origin,
		() => ''
	)

	useEffect(() => {
		if (statIds.length > 0 && !statIds.includes(statId))
			setStatId(statIds[0]!)
	}, [statIds, statId])

	if (!profile) return null

	const invalidateAll = () => {
		qc.invalidateQueries({ queryKey: ['personal'] })
		onChanged()
	}

	const refresh = async () => {
		setBusy(true)
		try {
			await personalService.snapshotNow()
			toast.success(t('snapshotOk'))
			invalidateAll()
		} catch (e) {
			toast.error(apiError(e, t('snapshotError')))
		} finally {
			setBusy(false)
		}
	}

	const togglePublic = async () => {
		setVisibilityBusy(true)
		try {
			await personalService.setVisibility(!profile.is_public)
			toast.success(t('visibilityOk'))
			invalidateAll()
		} catch (e) {
			toast.error(apiError(e, 'Error'))
		} finally {
			setVisibilityBusy(false)
		}
	}

	const unlink = async () => {
		setUnlinkBusy(true)
		try {
			await personalService.unlink()
			invalidateAll()
		} catch (e) {
			toast.error(apiError(e, 'Error'))
		} finally {
			setUnlinkBusy(false)
		}
	}

	const publicUrl =
		profile.is_public && origin
			? `${origin}/stats/${encodeURIComponent(profile.character_name)}`
			: null

	const keyCards = OVERVIEW_STATS.filter(
		(id) => series[id] && series[id]?.length > 0
	)

	const selectedPoints = series[statId] ?? []
	const selectedDelta = totalDeltas.get(statId) ?? 0

	return (
		<div className="flex min-w-0 flex-col gap-7">
			<Card.Root className="flex flex-col gap-4">
				<div className="flex flex-wrap items-center justify-between gap-4">
					<div className="flex items-center gap-3.5">
						<div className="border-border/70 flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-white/2">
							{summary?.last?.profile?.alliance ? (
								<Image
									alt={summary.last.profile.alliance}
									height={32}
									src={`/images/alliance/${summary.last.profile.alliance}.png`}
									width={32}
								/>
							) : (
								<Icon className="size-5" icon="lucide:user" />
							)}
						</div>
						<div className="flex min-w-0 flex-col gap-1">
							<h2 className="text-[0.8125rem] text-white">
								{profile.character_name}
							</h2>
							<p className="text-muted-foreground font-mono text-[0.625rem] leading-relaxed">
								{profile.region} ·{' '}
								{t('snapshots', { n: summary?.snapshots ?? 0 })}
								{profile.last_snapshot_at &&
									` · ${new Date(profile.last_snapshot_at).toLocaleString(locale)}`}
							</p>
							{summary?.last?.profile?.clan && (
								<p className="text-muted-foreground font-mono text-[0.625rem]">
									[{summary.last.profile.clan.tag}]{' '}
									{summary.last.profile.clan.name}
								</p>
							)}
						</div>
					</div>
					<div className="flex flex-wrap gap-2">
						<Button disabled={busy} onClick={refresh} size="sm">
							{busy ? t('refreshing') : t('refresh')}
						</Button>
						<Button
							disabled={visibilityBusy}
							onClick={togglePublic}
							size="sm"
							variant={profile.is_public ? 'outline' : 'primary'}
						>
							{profile.is_public
								? t('makePrivate')
								: t('makePublic')}
						</Button>
						<Modal.Root
							onOpenChange={setUnlinkOpen}
							open={unlinkOpen}
						>
							<Modal.Trigger variant="ghost">
								{t('unlink')}
							</Modal.Trigger>
							<Modal.Content className="max-w-md">
								<Modal.Header>
									<Modal.Title>
										{t('unlinkTitle')}
									</Modal.Title>
								</Modal.Header>
								<Modal.Body>
									{t.rich('unlinkBody', {
										name: ` «${profile.character_name}»`,
										span: (chunks) => (
											<span className="text-primary font-mono text-sm">
												{chunks}
											</span>
										),
										danger: (chunks) => (
											<span className="text-red-300">
												{chunks}
											</span>
										),
									})}
								</Modal.Body>
								<Modal.Footer>
									<Modal.Close>{t('cancel')}</Modal.Close>
									<Modal.Action
										className="gap-2"
										closeOnClick
										disabled={unlinkBusy}
										onClick={unlink}
										variant="danger"
									>
										{unlinkBusy ? (
											<Icon
												className="animate-spin text-base"
												icon="lucide:loader-circle"
											/>
										) : (
											<Icon
												className="text-base"
												icon="lucide:unlink"
											/>
										)}
										{t('unlink')}
									</Modal.Action>
								</Modal.Footer>
							</Modal.Content>
						</Modal.Root>
					</div>
				</div>
				{publicUrl ? (
					<button
						className="border-border/70 text-primary cursor-pointer truncate rounded-xl border bg-white/2 px-3 py-2 text-left font-mono text-[0.625rem] hover:bg-white/5"
						onClick={() => {
							navigator.clipboard.writeText(publicUrl)
							toast.success(t('copied'))
						}}
						type="button"
					>
						{publicUrl}
					</button>
				) : (
					<p className="text-muted-foreground font-mono text-[0.625rem]">
						{t('privateHint')}
					</p>
				)}
			</Card.Root>

			<Tabs.Root onValueChange={setTab} value={tab}>
				<Tabs.List className="grid grid-cols-3">
					<Tabs.Trigger value="overview">
						{t('tabOverview')}
					</Tabs.Trigger>
					<Tabs.Trigger value="stages">{t('tabStages')}</Tabs.Trigger>
					<Tabs.Trigger value="sessions">
						{t('tabSessions')}
					</Tabs.Trigger>
				</Tabs.List>

				<Tabs.Content value="overview">
					{isLoading ? (
						<Skeleton className="h-64 w-full" />
					) : (summary?.snapshots ?? 0) === 0 ? (
						<Card.Root className="text-muted-foreground font-mono text-[0.625rem]">
							{t('noSnapshots')}
						</Card.Root>
					) : (
						<div className="flex flex-col gap-4">
							<div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
								{keyCards.map((id) => {
									const v = lastValues.get(id)
									const d = totalDeltas.get(id) ?? 0
									return (
										<button
											className={`smooth cursor-pointer rounded-2xl border px-4 py-3 text-left transition-colors ${
												statId === id
													? 'border-primary/60 bg-primary/10'
													: 'border-border/70 bg-white/2 hover:bg-white/5'
											}`}
											key={id}
											onClick={() => setStatId(id)}
											type="button"
										>
											<p className="text-muted-foreground text-[0.6875rem]">
												{statLabel(id)}
											</p>
											<p className="truncate text-xl text-white">
												{v !== undefined
													? formatStatValue(
															id,
															v,
															locale
														)
													: '—'}
											</p>
											<p
												className={`font-mono text-[0.625rem] ${d >= 0 ? 'text-primary' : 'text-destructive'}`}
											>
												{formatDelta(id, d, locale)} ·{' '}
												{t('forPeriod')}
											</p>
										</button>
									)
								})}
							</div>

							<Card.Root className="flex flex-col gap-4">
								<div className="flex flex-wrap items-center justify-between gap-2">
									<MetricSelect
										derivedIds={derivedIds}
										ids={statIds}
										onChange={setStatId}
										value={statId}
									/>
									<div className="flex gap-2">
										<Button
											onClick={() => setMode('absolute')}
											size="sm"
											variant={
												mode === 'absolute'
													? 'primary'
													: 'outline'
											}
										>
											{t('absolute')}
										</Button>
										<Button
											onClick={() => setMode('delta')}
											size="sm"
											variant={
												mode === 'delta'
													? 'primary'
													: 'outline'
											}
										>
											{t('growth')}
										</Button>
									</div>
								</div>

								<div className="flex flex-wrap gap-x-4 gap-y-1 text-[0.75rem]">
									<span className="text-white/90">
										{statLabel(statId)}
									</span>
									<span
										className={
											selectedDelta >= 0
												? 'text-green-500'
												: 'text-red-500'
										}
									>
										{formatDelta(
											statId,
											selectedDelta,
											locale
										)}{' '}
										{t('forPeriod')}
									</span>
								</div>
								<StatChart
									label={statLabel(statId)}
									mode={mode}
									points={selectedPoints}
									statId={statId}
								/>
							</Card.Root>
						</div>
					)}
				</Tabs.Content>

				<Tabs.Content value="stages">
					<StageSummaryCard stageStats={stageStats} />
				</Tabs.Content>

				<Tabs.Content value="sessions">
					<PersonalSessions region={profile.region} />
				</Tabs.Content>
			</Tabs.Root>
		</div>
	)
}
