'use client'

import { Icon } from '@iconify/react'
import {
	createContext,
	type ReactNode,
	useCallback,
	useContext,
	useEffect,
	useRef,
	useState,
} from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/shared/lib/cn'
import { Slot } from '@/shared/lib/slot'
import { Button, type ButtonVariant } from './button'

interface LightBoxContextValue {
	isOpen: boolean
	open: () => void
	close: () => void
}

const LightBoxContext = createContext<LightBoxContextValue | null>(null)

function useLightBox() {
	const context = useContext(LightBoxContext)
	if (!context) {
		throw new Error(
			'LightBox components must be used inside <LightBox.Root>'
		)
	}
	return context
}

export interface LightBoxRootProps {
	children: ReactNode
	defaultOpen?: boolean
	open?: boolean
	onOpenChange?: (open: boolean) => void
}

export function LightBoxRoot({
	children,
	defaultOpen = false,
	open: controlledOpen,
	onOpenChange,
}: LightBoxRootProps) {
	const [isOpen, setIsOpen] = useState<boolean>(
		typeof controlledOpen === 'boolean' ? controlledOpen : defaultOpen
	)
	const onOpenChangeRef = useRef(onOpenChange)

	useEffect(() => {
		onOpenChangeRef.current = onOpenChange
	})

	useEffect(() => {
		if (typeof controlledOpen === 'boolean') setIsOpen(controlledOpen)
	}, [controlledOpen])

	const open = useCallback(() => {
		setIsOpen(true)
		onOpenChangeRef.current?.(true)
	}, [])
	const close = useCallback(() => {
		setIsOpen(false)
		onOpenChangeRef.current?.(false)
	}, [])

	return (
		<LightBoxContext.Provider value={{ isOpen, open, close }}>
			{children}
		</LightBoxContext.Provider>
	)
}

export interface LightBoxTriggerProps {
	children: ReactNode
	className?: string
	variant?: ButtonVariant
	asChild?: boolean
}

export function LightBoxTrigger({
	children,
	className,
	variant = 'outline',
	asChild = false,
}: LightBoxTriggerProps) {
	const { open } = useLightBox()
	if (asChild) {
		return (
			<Slot className={cn('cursor-pointer', className)} onClick={open}>
				{children}
			</Slot>
		)
	}
	return (
		<Button
			className={cn('cursor-pointer font-medium', className)}
			onClick={open}
			variant={variant}
		>
			{children}
		</Button>
	)
}

export interface LightBoxContentProps {
	src: string
	alt?: string
	className?: string
	zoom?: boolean
	closeOnBackdrop?: boolean
}

export function LightBoxContent({
	src,
	alt = '',
	className,
	zoom = true,
	closeOnBackdrop = true,
}: LightBoxContentProps) {
	const { isOpen, close } = useLightBox()
	const [scale, setScale] = useState(1)
	const [position, setPosition] = useState({ x: 0, y: 0 })
	const [mounted, setMounted] = useState(isOpen)
	const [closing, setClosing] = useState(false)
	const dragging = useRef(false)
	const dragStart = useRef({ x: 0, y: 0, px: 0, py: 0 })

	useEffect(() => {
		if (isOpen) {
			setMounted(true)
			setClosing(false)
			return
		}
		if (!mounted) return

		setClosing(true)
		const timeout = setTimeout(() => {
			setMounted(false)
			setClosing(false)
		}, 180)
		return () => clearTimeout(timeout)
	}, [isOpen, mounted])

	useEffect(() => {
		if (!isOpen) return
		setScale(1)
		setPosition({ x: 0, y: 0 })
	}, [isOpen])

	useEffect(() => {
		if (!isOpen) return
		const onKey = (event: KeyboardEvent) => {
			if (event.key === 'Escape') close()
			if (event.key === '+' || event.key === '=')
				setScale((current) => Math.min(4, current + 0.25))
			if (event.key === '-' || event.key === '_')
				setScale((current) => Math.max(1, current - 0.25))
		}
		document.addEventListener('keydown', onKey)
		return () => document.removeEventListener('keydown', onKey)
	}, [isOpen, close])

	useEffect(() => {
		if (!isOpen) return
		const previous = document.body.style.overflow
		document.body.style.overflow = 'hidden'
		return () => {
			document.body.style.overflow = previous
		}
	}, [isOpen])

	if (typeof document === 'undefined' || !mounted) return null

	const onWheel = (event: React.WheelEvent) => {
		if (!zoom) return
		event.preventDefault()
		setScale((current) =>
			Math.min(4, Math.max(1, current - event.deltaY * 0.001))
		)
	}

	const onPointerDown = (event: React.PointerEvent) => {
		if (scale <= 1) return
		dragging.current = true
		dragStart.current = {
			x: event.clientX,
			y: event.clientY,
			px: position.x,
			py: position.y,
		}
		event.currentTarget.setPointerCapture(event.pointerId)
	}

	const onPointerMove = (event: React.PointerEvent) => {
		if (!dragging.current) return
		setPosition({
			x: dragStart.current.px + event.clientX - dragStart.current.x,
			y: dragStart.current.py + event.clientY - dragStart.current.y,
		})
	}

	return createPortal(
		<div
			aria-modal="true"
			className={cn(
				'bg-background/85 fixed inset-0 z-[9999999] flex cursor-zoom-in items-center justify-center backdrop-blur-sm',
				closing
					? 'pointer-events-none animate-[fade-out_180ms_ease-in_forwards]'
					: 'animate-[fade-in_180ms_ease-out]'
			)}
			onClick={(event) => {
				if (closeOnBackdrop && event.target === event.currentTarget)
					close()
			}}
			onDoubleClick={() => {
				if (scale > 1) {
					setScale(1)
					setPosition({ x: 0, y: 0 })
				} else {
					setScale(2)
				}
			}}
			onPointerDown={onPointerDown}
			onPointerMove={onPointerMove}
			onPointerUp={() => {
				dragging.current = false
			}}
			onWheel={onWheel}
			role="dialog"
		>
			<div
				className={cn(
					'relative z-10 max-h-[90dvh] max-w-[90dvw] overflow-hidden rounded-2xl',
					dragging.current ? '' : 'transition-transform duration-150',
					className
				)}
				style={{
					transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
				}}
			>
				<img
					alt={alt}
					className="block max-h-[90dvh] max-w-[90dvw] object-contain select-none"
					draggable={false}
					src={src}
				/>
			</div>
			<Button
				aria-label="Закрыть"
				className="absolute top-4 right-4 rounded-full"
				onClick={close}
				size="icon"
				variant="ghost"
			>
				<Icon className="text-xl" icon="lucide:x" />
			</Button>
		</div>,
		document.body
	)
}

export const LightBox = {
	Root: LightBoxRoot,
	Trigger: LightBoxTrigger,
	Content: LightBoxContent,
}
