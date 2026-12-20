export type ServerOnlineEntry = {
	region: string
	serverId: string
	online: number
	updatedAt: Date
}

export type ServerOnlineHistoryPoint = {
	region: string
	createdAt: Date
	online: number
}

export type ServerOnlinePeak = {
	date: string
	region: string
	peak: number
}

export type EmissionInfo = {
	region: string
	currentStart?: string | null
	previousStart?: string | null
	previousEnd?: string | null
}

export type StormState = 'PREPARATION' | 'ACTIVE' | 'ENDING' | null

export type StormInfo = {
	region: string
	supported: boolean
	available: boolean
	online: boolean
	stale: boolean
	state: StormState
	stateChangeTime: string | null
	startTime: string | null
	nextStartAt: string | null
	secondsUntilStart: number | null
	scheduleExpired: boolean
	observedAt: string | null
	ageSeconds: number | null
	freshnessReason: string | null
	error: string | null
}
