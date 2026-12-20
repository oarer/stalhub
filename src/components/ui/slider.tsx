'use client'

import { useCallback, useEffect, useRef } from 'react'
import { cn } from '@/shared/lib/cn'

export interface SliderProps {
	className?: string
	disabled?: boolean
	max?: number
	min?: number
	onValueChange?: (value: number) => void
	step?: number
	value: number
}

export function Slider({
	className,
	disabled = false,
	max = 100,
	min = 0,
	onValueChange,
	step = 1,
	value,
}: SliderProps) {
	const containerRef = useRef<HTMLDivElement>(null)
	const onValueChangeRef = useRef(onValueChange)

	useEffect(() => {
		onValueChangeRef.current = onValueChange
	}, [onValueChange])

	const rafRef = useRef<number | null>(null)
	const pendingRef = useRef<number | null>(null)

	const flushUpdate = useCallback(() => {
		if (rafRef.current !== null) {
			cancelAnimationFrame(rafRef.current)
			rafRef.current = null
		}
		const pending = pendingRef.current
		if (pending === null) return
		pendingRef.current = null
		onValueChangeRef.current?.(pending)
	}, [])

	const scheduleUpdate = useCallback((next: number) => {
		pendingRef.current = next
		if (rafRef.current !== null) return
		rafRef.current = requestAnimationFrame(() => {
			rafRef.current = null
			const pending = pendingRef.current
			if (pending === null) return
			pendingRef.current = null
			onValueChangeRef.current?.(pending)
		})
	}, [])

	useEffect(
		() => () => {
			if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
		},
		[]
	)

	const clamp = useCallback(
		(next: number) => Math.max(min, Math.min(max, Number(next.toFixed(3)))),
		[max, min]
	)

	const percent = ((clamp(value) - min) / (max - min)) * 100

	const valueFromPointer = (clientX: number) => {
		const rect = containerRef.current?.getBoundingClientRect()
		if (!rect || rect.width === 0) return value
		const ratio = (clientX - rect.left) / rect.width
		const raw = min + ratio * (max - min)
		const stepped = Math.round((raw - min) / step) * step + min
		return clamp(stepped)
	}

	const handlePointerDown = (event: React.PointerEvent) => {
		if (disabled) return
		event.preventDefault()
		containerRef.current?.setPointerCapture(event.pointerId)
		scheduleUpdate(valueFromPointer(event.clientX))
	}

	const handlePointerMove = (event: React.PointerEvent) => {
		if (disabled || !event.buttons) return
		scheduleUpdate(valueFromPointer(event.clientX))
	}

	const handlePointerEnd = (event: React.PointerEvent) => {
		if (disabled) return
		if (containerRef.current?.hasPointerCapture(event.pointerId)) {
			containerRef.current.releasePointerCapture(event.pointerId)
		}
		flushUpdate()
	}

	const handleKeyDown = useCallback(
		(event: React.KeyboardEvent) => {
			if (disabled) return

			let next: number | null = null
			switch (event.key) {
				case 'ArrowRight':
				case 'ArrowUp':
					next = value + step
					break
				case 'ArrowLeft':
				case 'ArrowDown':
					next = value - step
					break
				case 'Home':
					next = min
					break
				case 'End':
					next = max
					break
				default:
					return
			}

			event.preventDefault()
			onValueChangeRef.current?.(clamp(next))
		},
		[clamp, disabled, max, min, step, value]
	)

	return (
		<div
			aria-disabled={disabled}
			aria-valuemax={max}
			aria-valuemin={min}
			aria-valuenow={value}
			className={cn(
				'group relative flex h-6 w-full cursor-pointer touch-none items-center outline-none select-none',
				disabled && 'cursor-not-allowed opacity-50',
				className
			)}
			onKeyDown={handleKeyDown}
			onPointerCancel={handlePointerEnd}
			onPointerDown={handlePointerDown}
			onPointerMove={handlePointerMove}
			onPointerUp={handlePointerEnd}
			ref={containerRef}
			role="slider"
			tabIndex={disabled ? -1 : 0}
		>
			<div className="bg-secondary relative h-1.5 w-full rounded-full">
				<div
					className="bg-primary absolute inset-y-0 left-0 rounded-full"
					style={{ width: `${percent}%` }}
				/>
			</div>
			<div
				className="bg-foreground pointer-events-none absolute size-3.5 -translate-x-1/2 rounded-full shadow-md transition-transform group-focus-within:scale-110 group-hover:scale-110"
				style={{ left: `${percent}%` }}
			/>
		</div>
	)
}

export default Slider
