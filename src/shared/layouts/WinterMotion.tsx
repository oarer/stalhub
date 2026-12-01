'use client'

import { useEffect } from 'react'
import { useWinterStore } from '@/stores/useWinter.store'

export default function WinterMotion() {
	const paused = useWinterStore((s) => s.paused)
	const autoPause = useWinterStore((s) => s.autoPause)

	useEffect(() => {
		document.documentElement.dataset.winterPaused = paused
			? 'true'
			: 'false'
	}, [paused])

	return null
}
