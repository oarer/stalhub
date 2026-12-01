'use client'

import { useEffect, useMemo, useState } from 'react'
import { useWinterEnabled, useWinterStore } from '@/stores/useWinter.store'

type Flake = {
	left: number
	size: number
	duration: number
	delay: number
	drift: number
	opacity: number
	blur: number
}

const FLAKE_COUNT = 53

function buildFlakes(): Flake[] {
	return Array.from({ length: FLAKE_COUNT }, (_, index) => {
		const depth = (index * 37) % 100
		return {
			left: (index * 41 + 7) % 100,
			size: 2 + (depth % 5),
			duration: 26 + (depth % 22),
			delay: -((index * 3.7) % 40),
			drift: (index % 2 === 0 ? 1 : -1) * (12 + (index % 7) * 6),
			opacity: 0.22 + (depth / 100) * 0.4,
			blur: depth > 70 ? 1 : 0,
		}
	})
}

export default function WinterSnowfall() {
	const paused = useWinterStore((s) => s.paused)
	const winterEnabled = useWinterEnabled()
	const [motionEnabled, setMotionEnabled] = useState(false)
	const flakes = useMemo(buildFlakes, [])

	useEffect(() => {
		const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
		const sync = () => setMotionEnabled(!motion.matches)
		sync()
		motion.addEventListener('change', sync)
		return () => motion.removeEventListener('change', sync)
	}, [])

	if (!motionEnabled || !winterEnabled) return null

	return (
		<div
			aria-hidden="true"
			className="winter-layer winter-anim pointer-events-none fixed inset-0 z-1 overflow-hidden"
			style={paused ? { animationPlayState: 'paused' } : undefined}
		>
			{flakes.map((flake, index) => (
				<span
					className="winter-snowflake winter-anim"
					key={index}
					style={
						{
							left: `${flake.left}%`,
							width: flake.size,
							height: flake.size,
							'--winter-duration': `${flake.duration}s`,
							'--winter-delay': `${flake.delay}s`,
							'--winter-drift': `${flake.drift}px`,
							'--winter-opacity': flake.opacity,
							'--winter-blur': `${flake.blur}px`,
							animationPlayState: paused ? 'paused' : undefined,
						} as React.CSSProperties
					}
				/>
			))}
		</div>
	)
}
