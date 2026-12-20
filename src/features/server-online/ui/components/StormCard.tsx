'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { Badge } from '@/components/ui/Badge'
import { formatDate } from '@/lib/date'
import type { StormInfo } from '@/types/server-online.type'

function formatCountdown(ms: number) {
	const totalSeconds = Math.max(0, Math.floor(ms / 1000))
	const hours = Math.floor(totalSeconds / 3600)
	const minutes = Math.floor((totalSeconds % 3600) / 60)
	const seconds = totalSeconds % 60
	return [hours, minutes, seconds]
		.map((value) => String(value).padStart(2, '0'))
		.join(':')
}

export function StormCard({
	region,
	label,
	storm,
	loading = false,
}: {
	region: string
	label: string
	storm?: StormInfo
	loading?: boolean
}) {
	const t = useTranslations()
	const targetMs =
		storm?.nextStartAt && !storm.scheduleExpired
			? Date.parse(storm.nextStartAt)
			: Number.NaN
	const hasTarget = Number.isFinite(targetMs)
	const [now, setNow] = useState(() => Date.now())

	useEffect(() => {
		if (!hasTarget) return
		const tick = () => setNow(Date.now())
		tick()
		const id = window.setInterval(tick, 1000)
		return () => window.clearInterval(id)
	}, [hasTarget])

	const unavailable = !storm || Boolean(storm.error) || !storm.available
	const offline = storm ? !storm.online : false
	const stale = storm ? storm.stale : false

	let statusLabel = t('servers.stormNoData')
	let statusVariant: 'success' | 'secondary' | 'primary' | 'exbo' | 'danger' =
		'secondary'

	if (!loading) {
		if (unavailable) {
			statusLabel = t('servers.stormNoData')
		} else if (offline) {
			statusLabel = t('servers.stormOffline')
			statusVariant = 'danger'
		} else if (stale) {
			statusLabel = t('servers.stormStale')
		} else if (storm.state === 'ACTIVE') {
			statusLabel = t('servers.stormStateActive')
			statusVariant = 'success'
		} else if (storm.state === 'PREPARATION') {
			statusLabel = t('servers.stormStatePreparing')
			statusVariant = 'exbo'
		} else if (storm.state === 'ENDING') {
			statusLabel = t('servers.stormStateEnding')
			statusVariant = 'primary'
		} else {
			statusLabel = t('servers.stormStateInactive')
		}
	}

	const remaining = hasTarget ? targetMs - now : 0
	const startedAt =
		storm && (storm.state === 'ACTIVE' || storm.state === 'ENDING')
			? (storm.startTime ?? storm.stateChangeTime)
			: null

	return (
		<div className="bg-accent/40 rounded-lg p-3 text-sm">
			<div className="flex items-center justify-between gap-2">
				<div className="flex items-center gap-1.5 font-mono font-semibold">
					<Icon
						className="text-primary text-base"
						icon="lucide:cloud-snow"
					/>
					{label || region}
				</div>
				{loading ? (
					<Badge variant="secondary">…</Badge>
				) : (
					<Badge variant={statusVariant}>{statusLabel}</Badge>
				)}
			</div>

			{!loading && !unavailable && storm ? (
				<div className="text-foreground mt-2 flex flex-col gap-1">
					{startedAt ? (
						<span>
							{t('servers.stormStarted')}: {formatDate(startedAt)}
						</span>
					) : null}
					{storm.nextStartAt && !storm.scheduleExpired ? (
						<>
							<span>
								{t('servers.stormNextStart')}:{' '}
								{formatDate(storm.nextStartAt)}
							</span>
							{hasTarget && remaining > 0 ? (
								<span className="text-muted-foreground">
									{t('servers.stormStartsIn')}:{' '}
									<span className="font-mono">
										{formatCountdown(remaining)}
									</span>
								</span>
							) : null}
						</>
					) : null}
					{storm.observedAt ? (
						<span className="text-muted-foreground">
							{t('servers.stormUpdated')}:{' '}
							{formatDate(storm.observedAt)}
						</span>
					) : null}
				</div>
			) : null}
		</div>
	)
}
