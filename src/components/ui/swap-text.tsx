'use client'

import {
	useCallback,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
} from 'react'
import { cn } from '@/shared/lib/cn'

export interface SwapTextProps {
	texts: string[]
	className?: string
	barClassName?: string
	interval?: number
}

export function SwapText({
	texts,
	className,
	barClassName,
	interval = 2500,
}: SwapTextProps) {
	const [index, setIndex] = useState(0)
	const [widths, setWidths] = useState<number[]>([])
	const measureRefs = useRef<(HTMLSpanElement | null)[]>([])
	const measureBoxRef = useRef<HTMLSpanElement>(null)

	useEffect(() => {
		if (texts.length <= 1) return
		const id = setInterval(() => {
			setIndex((previous) => (previous + 1) % texts.length)
		}, interval)
		return () => clearInterval(id)
	}, [texts.length, interval])

	const measureAll = useCallback(() => {
		setWidths((previous) => {
			const next = texts.map(
				(_, position) => measureRefs.current[position]?.offsetWidth ?? 0
			)
			return previous.length === next.length &&
				previous.every((width, position) => width === next[position])
				? previous
				: next
		})
	}, [texts])

	useLayoutEffect(() => {
		measureAll()
	}, [measureAll])

	useEffect(() => {
		measureAll()
		document.fonts?.ready.then(() => measureAll()).catch(() => undefined)
		const box = measureBoxRef.current
		if (!box) return
		const observer = new ResizeObserver(() => measureAll())
		observer.observe(box)
		return () => observer.disconnect()
	}, [measureAll])

	if (texts.length === 0) return null

	return (
		<span
			className={cn(
				'relative inline-flex flex-col pb-[0.12em]',
				className
			)}
		>
			<span className="inline-flex" key={texts[index]}>
				{texts[index].split('').map((char, position) => (
					<span
						className="mb-[-0.08em] inline-block animate-[swap-letter_400ms_cubic-bezier(0.22,1,0.36,1)_both] pb-[0.08em] align-bottom italic"
						key={`${texts[index]}-${position}`}
						style={{ animationDelay: `${position * 35}ms` }}
					>
						{char === ' ' ? '\u00A0' : char}
					</span>
				))}
			</span>
			<span
				aria-hidden
				className={cn(
					'mt-[0.12em] h-[0.07em] min-h-0.75 origin-left rounded-full bg-current transition-[width] duration-500 ease-out',
					barClassName
				)}
				style={{ width: widths[index] ?? '100%' }}
			/>
			<span
				aria-hidden
				className="pointer-events-none absolute top-0 left-0 flex whitespace-nowrap opacity-0"
				ref={measureBoxRef}
			>
				{texts.map((word, position) => (
					<span
						className="inline-block"
						key={word}
						ref={(element) => {
							measureRefs.current[position] = element
						}}
					>
						{word}
					</span>
				))}
			</span>
		</span>
	)
}

export default SwapText
