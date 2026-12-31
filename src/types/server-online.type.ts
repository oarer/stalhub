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

export type NewYearEntry = {
	position: number
	nickname: string
	score: number
	treeScore: number
	eventScore: number
	snowmanFeedRaw: number
}

export type NewYearLeaderboard = {
	region: string
	count: number
	players: NewYearEntry[]
	leagueThresholds: number[]
	metadataValue: number | null
	updatedAt: string | null
	observedAt: string | null
	error: string | null
}

export type NewYearMetricsPeriod = '1m' | '5m' | '10m' | '1h'

export type NewYearGrowthMetrics = Record<
	NewYearMetricsPeriod,
	number | null
>

export type NewYearComparedAt = Record<NewYearMetricsPeriod, string | null>

export type NewYearTopMetric = {
	position: number
	nickname: string
	score: number
	growth: NewYearGrowthMetrics
}

export type NewYearCohortMetric = {
	size: number
	minScore: number | null
	topScore: number | null
	minGrowth: NewYearGrowthMetrics
	topGrowth: NewYearGrowthMetrics
}

export type NewYearMetrics = {
	region: string
	top: NewYearTopMetric | null
	top250: NewYearCohortMetric
	top1000: NewYearCohortMetric
	updatedAt: string | null
	observedAt: string | null
	comparedAt: NewYearComparedAt
	error: string | null
}
