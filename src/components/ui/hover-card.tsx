'use client'

import {
	createContext,
	type HTMLAttributes,
	useCallback,
	useContext,
	useEffect,
	useId,
	useRef,
	useState,
} from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/shared/lib/cn'
import { Slot } from '@/shared/lib/slot'

export type HoverCardSide = 'top' | 'bottom' | 'left' | 'right'
type Align = 'start' | 'center' | 'end'

interface HoverCardContextValue {
	open: boolean
	setOpen: (open: boolean) => void
	anchorRef: React.RefObject<HTMLDivElement | null>
}

const HoverCardContext = createContext<HoverCardContextValue | null>(null)

function useHoverCard() {
	const context = useContext(HoverCardContext)
	if (!context) {
		throw new Error(
			'HoverCard components must be used within <HoverCard.Root>'
		)
	}
	return context
}

export interface HoverCardRootProps extends HTMLAttributes<HTMLDivElement> {
	defaultOpen?: boolean
	open?: boolean
	onOpenChange?: (open: boolean) => void
	openDelay?: number
	closeDelay?: number
}

export function HoverCardRoot({
	defaultOpen = false,
	open: controlledOpen,
	onOpenChange,
	openDelay = 200,
	closeDelay = 200,
	className,
	children,
	...props
}: HoverCardRootProps) {
	const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen)
	const isControlled = controlledOpen !== undefined
	const open = isControlled ? controlledOpen : uncontrolledOpen
	const anchorRef = useRef<HTMLDivElement | null>(null)

	const setOpen = useCallback(
		(value: boolean) => {
			if (!isControlled) setUncontrolledOpen(value)
			onOpenChange?.(value)
		},
		[isControlled, onOpenChange]
	)

	const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
	const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

	const clearTimers = useCallback(() => {
		if (openTimer.current) clearTimeout(openTimer.current)
		if (closeTimer.current) clearTimeout(closeTimer.current)
	}, [])

	const handleEnter = useCallback(() => {
		clearTimers()
		openTimer.current = setTimeout(() => setOpen(true), openDelay)
	}, [clearTimers, openDelay, setOpen])

	const handleLeave = useCallback(() => {
		clearTimers()
		closeTimer.current = setTimeout(() => setOpen(false), closeDelay)
	}, [clearTimers, closeDelay, setOpen])

	useEffect(() => clearTimers, [clearTimers])

	return (
		<HoverCardContext.Provider value={{ open, setOpen, anchorRef }}>
			<div
				className={cn('relative inline-block w-fit', className)}
				onMouseEnter={handleEnter}
				onMouseLeave={handleLeave}
				ref={anchorRef}
				{...props}
			>
				{children}
			</div>
		</HoverCardContext.Provider>
	)
}

export interface HoverCardTriggerProps
	extends HTMLAttributes<HTMLDivElement> {
	asChild?: boolean
}

export function HoverCardTrigger({
	className,
	asChild = false,
	...props
}: HoverCardTriggerProps) {
	const Comp = asChild ? Slot : 'div'
	return (
		<Comp
			className={cn(!asChild && 'inline-block cursor-pointer', className)}
			data-slot="hover-card-trigger"
			{...props}
		/>
	)
}

export interface HoverCardContentProps extends HTMLAttributes<HTMLDivElement> {
	side?: HoverCardSide
	align?: Align
	sideOffset?: number
	asChild?: boolean
}

const VIEWPORT_MARGIN = 8

export function HoverCardContent({
	className,
	side = 'bottom',
	align = 'center',
	sideOffset = 8,
	asChild: _asChild,
	children,
	onMouseEnter,
	onMouseLeave,
	style,
	...props
}: HoverCardContentProps) {
	const { open, anchorRef, setOpen } = useHoverCard()
	const id = useId()
	const [pos, setPos] = useState<{ left: number; top: number } | null>(null)
	const contentRef = useRef<HTMLDivElement | null>(null)
	const [mounted, setMounted] = useState(open)
	const [closing, setClosing] = useState(false)

	useEffect(() => {
		if (open) {
			setMounted(true)
			setClosing(false)
			return
		}
		if (!mounted) return

		setClosing(true)
		const timeout = setTimeout(() => {
			setMounted(false)
			setClosing(false)
		}, 150)
		return () => clearTimeout(timeout)
	}, [open, mounted])

	useEffect(() => {
		if (!mounted) {
			setPos(null)
			return
		}
		if (!open) return

		let raf = 0
		const place = () => {
			cancelAnimationFrame(raf)
			raf = requestAnimationFrame(() => {
				const anchor = anchorRef.current?.getBoundingClientRect()
				const contentEl = contentRef.current
				if (!anchor || !contentEl) return
				const content = {
					width: contentEl.offsetWidth,
					height: contentEl.offsetHeight,
				}

				const vw = window.innerWidth
				const vh = window.innerHeight
				const m = VIEWPORT_MARGIN
				let left = 0
				let top = 0

				if (side === 'top' || side === 'bottom') {
					left =
						align === 'start'
							? anchor.left
							: align === 'end'
								? anchor.right - content.width
								: anchor.left +
									anchor.width / 2 -
									content.width / 2
					left = Math.min(
						Math.max(left, m),
						Math.max(vw - content.width - m, m)
					)

					top =
						side === 'bottom'
							? anchor.bottom + sideOffset
							: anchor.top - content.height - sideOffset
					if (
						side === 'bottom' &&
						top + content.height > vh - m &&
						anchor.top - content.height - sideOffset >= m
					) {
						top = anchor.top - content.height - sideOffset
					}
					if (
						side === 'top' &&
						top < m &&
						anchor.bottom + sideOffset + content.height <= vh - m
					) {
						top = anchor.bottom + sideOffset
					}
					top = Math.min(
						Math.max(top, m),
						Math.max(vh - content.height - m, m)
					)
				} else {
					top =
						align === 'start'
							? anchor.top
							: align === 'end'
								? anchor.bottom - content.height
								: anchor.top +
									anchor.height / 2 -
									content.height / 2
					top = Math.min(
						Math.max(top, m),
						Math.max(vh - content.height - m, m)
					)

					left =
						side === 'right'
							? anchor.right + sideOffset
							: anchor.left - content.width - sideOffset
					if (
						side === 'right' &&
						left + content.width > vw - m &&
						anchor.left - content.width - sideOffset >= m
					) {
						left = anchor.left - content.width - sideOffset
					}
					if (
						side === 'left' &&
						left < m &&
						anchor.right + sideOffset + content.width <= vw - m
					) {
						left = anchor.right + sideOffset
					}
					left = Math.min(
						Math.max(left, m),
						Math.max(vw - content.width - m, m)
					)
				}

				setPos((prev) =>
					prev &&
					Math.abs(prev.left - left) < 0.5 &&
					Math.abs(prev.top - top) < 0.5
						? prev
						: { left, top }
				)
			})
		}

		place()
		window.addEventListener('scroll', place, true)
		window.addEventListener('resize', place)
		const observer =
			typeof ResizeObserver !== 'undefined' && contentRef.current
				? new ResizeObserver(place)
				: null
		if (contentRef.current) observer?.observe(contentRef.current)

		return () => {
			cancelAnimationFrame(raf)
			window.removeEventListener('scroll', place, true)
			window.removeEventListener('resize', place)
			observer?.disconnect()
		}
	}, [open, mounted, side, align, sideOffset, anchorRef])

	if (typeof document === 'undefined' || !mounted) return null

	return createPortal(
		<div
			aria-hidden={!open}
			className={cn(
				'bg-card border-border text-card-foreground z-50 max-h-[85vh] w-64 overflow-y-auto rounded-2xl border p-4 shadow-2xl shadow-black/50',
				closing
					? 'animate-[pop-out_150ms_ease-in_forwards]'
					: 'animate-[pop-in_150ms_ease-out]',
				className
			)}
			id={`hover-card-content-${id}`}
			onMouseEnter={(event) => {
				onMouseEnter?.(event)
				setOpen(true)
			}}
			onMouseLeave={(event) => {
				onMouseLeave?.(event)
				setOpen(false)
			}}
			ref={contentRef}
			role="dialog"
			style={{
				position: 'fixed',
				left: pos?.left ?? 0,
				top: pos?.top ?? 0,
				visibility: pos ? 'visible' : 'hidden',
				...style,
			}}
			{...props}
		>
			{children}
		</div>,
		document.body
	)
}

export const HoverCard = {
	Root: HoverCardRoot,
	Trigger: HoverCardTrigger,
	Content: HoverCardContent,
}
