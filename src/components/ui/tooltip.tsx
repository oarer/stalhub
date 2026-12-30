'use client'

import {
	createContext,
	type ReactNode,
	useCallback,
	useContext,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
} from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/shared/lib/cn'
import { Slot } from '@/shared/lib/slot'

export type TooltipPosition = 'top' | 'bottom' | 'left' | 'right'

interface TooltipContextValue {
	open: boolean
	setOpen: (open: boolean) => void
	position: TooltipPosition
	triggerRef: React.RefObject<HTMLDivElement | null>
}

const TooltipContext = createContext<TooltipContextValue | undefined>(undefined)

function useTooltip() {
	const context = useContext(TooltipContext)
	if (!context)
		throw new Error('Tooltip components must be used within a Root')
	return context
}

export interface TooltipRootProps {
	children: ReactNode
	position?: TooltipPosition
	delay?: number
	closeDelay?: number
	className?: string
}

export function TooltipRoot({
	children,
	position = 'top',
	delay = 200,
	closeDelay = 100,
	className,
}: TooltipRootProps) {
	const [open, setOpenState] = useState(false)
	const timeout = useRef<ReturnType<typeof setTimeout> | null>(null)
	const triggerRef = useRef<HTMLDivElement>(null)

	const setOpen = useCallback(
		(value: boolean) => {
			if (timeout.current) {
				clearTimeout(timeout.current)
				timeout.current = null
			}
			timeout.current = setTimeout(
				() => setOpenState(value),
				value ? delay : closeDelay
			)
		},
		[delay, closeDelay]
	)

	useEffect(
		() => () => {
			if (timeout.current) clearTimeout(timeout.current)
		},
		[]
	)

	return (
		<TooltipContext.Provider
			value={{ open, setOpen, position, triggerRef }}
		>
			<div className={cn('contents', className)} ref={triggerRef}>
				{children}
			</div>
		</TooltipContext.Provider>
	)
}

export interface TooltipTriggerProps {
	children: ReactNode
	underline?: boolean
	asChild?: boolean
}

export function TooltipTrigger({
	children,
	underline = true,
	asChild = false,
}: TooltipTriggerProps) {
	const { setOpen } = useTooltip()

	const handlers = {
		onBlur: () => setOpen(false),
		onFocus: () => setOpen(true),
		onPointerEnter: () => setOpen(true),
		onPointerLeave: () => setOpen(false),
	}

	if (asChild) {
		return (
			<Slot className="cursor-pointer" {...handlers}>
				{children}
			</Slot>
		)
	}

	return (
		<span
			className={cn(underline && 'underline', 'cursor-pointer')}
			onClick={() => setOpen(true)}
			tabIndex={0}
			{...handlers}
		>
			{children}
		</span>
	)
}

export interface TooltipContentProps {
	children: ReactNode
	className?: string
}

export function TooltipContent({ children, className }: TooltipContentProps) {
	const { open, position, setOpen, triggerRef } = useTooltip()
	const tooltipRef = useRef<HTMLDivElement>(null)
	const [coords, setCoords] = useState<{ top: number; left: number } | null>(
		null
	)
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

	const updatePosition = useCallback(() => {
		const trigger =
			triggerRef.current?.firstElementChild ?? triggerRef.current
		const tooltip = tooltipRef.current
		if (!trigger || !tooltip) return

		const rect = trigger.getBoundingClientRect()
		const width = tooltip.offsetWidth
		const height = tooltip.offsetHeight
		const gap = 8

		switch (position) {
			case 'top':
				setCoords({
					top: rect.top - gap - height,
					left: rect.left + rect.width / 2 - width / 2,
				})
				break
			case 'bottom':
				setCoords({
					top: rect.bottom + gap,
					left: rect.left + rect.width / 2 - width / 2,
				})
				break
			case 'left':
				setCoords({
					top: rect.top + rect.height / 2 - height / 2,
					left: rect.left - gap - width,
				})
				break
			case 'right':
				setCoords({
					top: rect.top + rect.height / 2 - height / 2,
					left: rect.right + gap,
				})
				break
		}
	}, [position, triggerRef])

	useLayoutEffect(() => {
		if (open && mounted) updatePosition()
	}, [open, mounted, updatePosition])

	useEffect(() => {
		if (!open) return
		window.addEventListener('scroll', updatePosition, true)
		window.addEventListener('resize', updatePosition)
		return () => {
			window.removeEventListener('scroll', updatePosition, true)
			window.removeEventListener('resize', updatePosition)
		}
	}, [open, updatePosition])

	if (typeof document === 'undefined' || !mounted) return null

	const arrowClass = {
		top: 'bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 rotate-45 border-r border-b',
		bottom: 'top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 rotate-45 border-t border-l',
		left: 'top-1/2 right-0 -translate-y-1/2 translate-x-1/2 rotate-45 border-t border-r',
		right: 'top-1/2 left-0 -translate-y-1/2 -translate-x-1/2 rotate-45 border-l border-b',
	}[position]

	return createPortal(
		<div
			className="pointer-events-none fixed z-99999"
			ref={tooltipRef}
			role="tooltip"
			style={{
				top: coords?.top ?? 0,
				left: coords?.left ?? 0,
				visibility: coords ? 'visible' : 'hidden',
			}}
		>
			<div
				className={cn(
					'bg-popover text-popover-foreground border-border relative max-w-sm rounded-xl border px-3 py-2 wrap-break-word shadow-xl shadow-black/40',
					closing
						? 'animate-[pop-out_150ms_ease-in_forwards]'
						: 'animate-[pop-in_150ms_ease-out]',
					className
				)}
				onPointerEnter={() => setOpen(true)}
				onPointerLeave={() => setOpen(false)}
			>
				<div className="font-mono text-[0.6875rem]">
					{children}
				</div>
				<span
					className={cn(
						'bg-popover border-border absolute size-2.5',
						arrowClass
					)}
				/>
			</div>
		</div>,
		document.body
	)
}

export const Tooltip = {
	Root: TooltipRoot,
	Trigger: TooltipTrigger,
	Content: TooltipContent,
}
