'use client'

import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import { cn } from '@/shared/lib/cn'

export interface GradientTextProps {
	children: ReactNode
	className?: string
	colors?: string[]
	animationSpeed?: number
	showBorder?: boolean
	direction?: 'horizontal' | 'vertical' | 'diagonal'
	pauseOnHover?: boolean
	yoyo?: boolean
}

export function GradientText({
	children,
	className,
	colors = ['var(--primary)', 'var(--info)', 'var(--success)'],
	animationSpeed = 8,
	showBorder = false,
	direction = 'horizontal',
	pauseOnHover = false,
	yoyo = true,
}: GradientTextProps) {
	const [paused, setPaused] = useState(false)
	const pausedRef = useRef(paused)
	pausedRef.current = paused

	const textRef = useRef<HTMLSpanElement>(null)
	const borderRef = useRef<HTMLDivElement>(null)
	const elapsedRef = useRef(0)

	useEffect(() => {
		const duration = animationSpeed * 1000
		if (duration <= 0) return

		let raf = 0
		let last: number | null = null

		const tick = (time: number) => {
			if (last === null) last = time
			const delta = time - last
			last = time
			if (!pausedRef.current) elapsedRef.current += delta

			const cycle = elapsedRef.current % (yoyo ? duration * 2 : duration)
			const progress = yoyo
				? cycle < duration
					? (cycle / duration) * 100
					: 100 - ((cycle - duration) / duration) * 100
				: (cycle / duration) * 100
			const position =
				direction === 'vertical'
					? `50% ${progress}%`
					: `${progress}% 50%`

			if (textRef.current)
				textRef.current.style.backgroundPosition = position
			if (borderRef.current)
				borderRef.current.style.backgroundPosition = position

			raf = requestAnimationFrame(tick)
		}

		raf = requestAnimationFrame(tick)
		return () => cancelAnimationFrame(raf)
	}, [animationSpeed, direction, yoyo])

	useEffect(() => {
		elapsedRef.current = 0
	}, [])

	const handleMouseEnter = useCallback(() => {
		if (pauseOnHover) setPaused(true)
	}, [pauseOnHover])

	const handleMouseLeave = useCallback(() => {
		if (pauseOnHover) setPaused(false)
	}, [pauseOnHover])

	const angle =
		direction === 'horizontal'
			? 'to right'
			: direction === 'vertical'
				? 'to bottom'
				: 'to bottom right'
	const gradientColors = [...colors, colors[0]].join(', ')
	const gradientStyle = {
		backgroundImage: `linear-gradient(${angle}, ${gradientColors})`,
		backgroundSize:
			direction === 'horizontal'
				? '300% 100%'
				: direction === 'vertical'
					? '100% 300%'
					: '300% 300%',
		backgroundRepeat: 'repeat',
	}

	return (
		<div
			className={cn(
				'relative mx-auto flex max-w-fit flex-row items-center justify-center overflow-hidden font-[Unbounded] font-light',
				showBorder && 'px-3 py-1.5',
				className
			)}
			onMouseEnter={handleMouseEnter}
			onMouseLeave={handleMouseLeave}
		>
			{showBorder ? (
				<div
					className="pointer-events-none absolute inset-0 rounded-2xl p-px"
					ref={borderRef}
					style={gradientStyle}
				>
					<div className="bg-background size-full rounded-[calc(1rem-1px)]" />
				</div>
			) : null}
			<span
				className="relative z-10 inline-block bg-clip-text text-transparent"
				ref={textRef}
				style={{ ...gradientStyle, WebkitBackgroundClip: 'text' }}
			>
				{children}
			</span>
		</div>
	)
}

export default GradientText
