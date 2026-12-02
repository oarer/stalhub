'use client'

import { useEffect, useMemo, useState } from 'react'
import { useWinterEnabled, useWinterStore } from '@/stores/useWinter.store'

const LAMP_COUNT = 21
const WAVE_AMPLITUDE = 8
const WAVE_COUNT = 3
const BASE_Y = 2.5

const LAMP_COLORS = [
	{ base: '#d96b6b', core: '#f7d3cd' },
	{ base: '#e39a63', core: '#f8e0c8' },
	{ base: '#76b98a', core: '#d8f0de' },
	{ base: '#f2e8d0', core: '#fffaf0' },
	{ base: '#d96b6b', core: '#f7d3cd' },
	{ base: '#e3c07a', core: '#f9edcf' },
	{ base: '#76b98a', core: '#d8f0de' },
]

function waveY(t: number) {
	const sway = Math.sin(t * Math.PI * WAVE_COUNT)
	return (
		BASE_Y + WAVE_AMPLITUDE * sway * sway + 0.8 * Math.sin(t * Math.PI * 7)
	)
}

export default function NavGarland() {
	const paused = useWinterStore((s) => s.paused)
	const autoPause = useWinterStore((s) => s.autoPause)
	const winterEnabled = useWinterEnabled()

	const [visible, setVisible] = useState(false)

	const wirePath = useMemo(() => {
		const samples = 120
		return Array.from({ length: samples + 1 }, (_, i) => {
			const t = i / samples
			return `${i === 0 ? 'M' : 'L'}${(t * 100).toFixed(2)} ${waveY(t).toFixed(2)}`
		}).join(' ')
	}, [])

	const lamps = useMemo(
		() =>
			Array.from({ length: LAMP_COUNT }, (_, index) => {
				const t = index / (LAMP_COUNT - 1)
				return {
					left: `${t * 100}%`,
					top: waveY(t) - 0.5,
					color: LAMP_COLORS[index % LAMP_COLORS.length],
				}
			}),
		[]
	)

	useEffect(() => {
		const media = window.matchMedia('(prefers-reduced-motion: reduce)')
		const sync = () => setVisible(!media.matches)
		sync()
		media.addEventListener('change', sync)
		return () => media.removeEventListener('change', sync)
	}, [])

	if (!visible || !winterEnabled) return null

	return (
		<div
			aria-hidden="true"
			className="winter-layer winter-anim pointer-events-none absolute inset-x-6 -bottom-5 hidden h-6 lg:block"
		>
			<svg
				className="winter-wire h-full w-full overflow-visible"
				fill="none"
				preserveAspectRatio="none"
				viewBox="0 0 100 24"
			>
				<path
					d={wirePath}
					stroke="color-mix(in oklab, var(--winter-frost-muted) 50%, #3b3226)"
					strokeLinecap="round"
					strokeLinejoin="round"
					strokeWidth="1.6"
					vectorEffect="non-scaling-stroke"
				/>
				<path
					d={wirePath}
					stroke="rgb(255 255 255 / 0.22)"
					strokeDasharray="2 3"
					strokeLinecap="round"
					strokeWidth="0.7"
					vectorEffect="non-scaling-stroke"
				/>
			</svg>
			{lamps.map((lamp, index) => (
				<span
					className="winter-bulb absolute"
					key={index}
					style={{
						left: lamp.left,
						top: `${lamp.top}px`,
						translate: '-50% 0',
					}}
				>
					<span className="winter-bulb-cap" />
					<span
						className="winter-lamp-blink winter-bulb-glass"
						style={{
							background: `radial-gradient(circle at 50% 32%, ${lamp.color.core} 0%, ${lamp.color.base} 58%, color-mix(in oklab, ${lamp.color.base} 62%, #2a2118) 100%)`,
							boxShadow: `inset 0 2px 2px rgb(255 255 255 / 0.55), inset 0 -3px 4px rgb(0 0 0 / 0.22), 0 0 7px 2px color-mix(in oklab, ${lamp.color.base} 55%, transparent), 0 0 18px 4px color-mix(in oklab, ${lamp.color.base} 26%, transparent)`,
							animationDelay: `${(index % 2) * 2.2}s`,
							animationDuration: '3s',
							animationPlayState: paused ? 'paused' : undefined,
						}}
					/>
				</span>
			))}
		</div>
	)
}
