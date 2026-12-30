'use client'

import {
	type ButtonHTMLAttributes,
	type CSSProperties,
	createContext,
	type HTMLAttributes,
	type ReactNode,
	useContext,
	useEffect,
	useId,
	useRef,
	useState,
} from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/shared/lib/cn'

interface DropdownContextValue {
	open: boolean
	setOpen: (open: boolean) => void
	contentId: string
	rootRef: React.RefObject<HTMLDivElement | null>
	contentRef: React.RefObject<HTMLDivElement | null>
}

const DropdownContext = createContext<DropdownContextValue | null>(null)

export function useDropdown() {
	const context = useContext(DropdownContext)
	if (!context) {
		throw new Error(
			'Dropdown components must be used inside <Dropdown.Root>'
		)
	}
	return context
}

export interface DropdownRootProps {
	children: ReactNode
	className?: string
	defaultOpen?: boolean
}

export function DropdownRoot({
	children,
	className,
	defaultOpen = false,
}: DropdownRootProps) {
	const [open, setOpen] = useState(defaultOpen)
	const contentId = useId()
	const rootRef = useRef<HTMLDivElement>(null)
	const contentRef = useRef<HTMLDivElement>(null)

	useEffect(() => {
		if (!open) return

		const onPointerDown = (event: PointerEvent) => {
			const target = event.target as Node
			if (
				!rootRef.current?.contains(target) &&
				!contentRef.current?.contains(target)
			) {
				setOpen(false)
			}
		}
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') setOpen(false)
		}

		document.addEventListener('pointerdown', onPointerDown)
		document.addEventListener('keydown', onKeyDown)
		return () => {
			document.removeEventListener('pointerdown', onPointerDown)
			document.removeEventListener('keydown', onKeyDown)
		}
	}, [open])

	return (
		<DropdownContext.Provider
			value={{ open, setOpen, contentId, rootRef, contentRef }}
		>
			<div className={cn('relative', className)} ref={rootRef}>
				{children}
			</div>
		</DropdownContext.Provider>
	)
}

export interface DropdownTriggerProps
	extends ButtonHTMLAttributes<HTMLButtonElement> {
	children: ReactNode
}

export function DropdownTrigger({
	className,
	children,
	type = 'button',
	...props
}: DropdownTriggerProps) {
	const { open, setOpen, contentId } = useDropdown()

	return (
		<button
			aria-controls={contentId}
			aria-expanded={open}
			aria-haspopup="menu"
			className={cn(
				'smooth focus-visible:ring-ring flex cursor-pointer items-center gap-2 rounded-xl focus-visible:ring-2 focus-visible:outline-none',
				className
			)}
			onClick={() => setOpen(!open)}
			type={type}
			{...props}
		>
			{children}
		</button>
	)
}

export interface DropdownContentProps extends HTMLAttributes<HTMLDivElement> {
	align?: 'start' | 'end'
	side?: 'top' | 'bottom'
}

export function DropdownContent({
	align = 'start',
	side = 'bottom',
	className,
	style,
	children,
	...props
}: DropdownContentProps) {
	const { open, contentId, rootRef, contentRef } = useDropdown()
	const [mounted, setMounted] = useState(open)
	const [closing, setClosing] = useState(false)
	const [position, setPosition] = useState<CSSProperties | null>(null)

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
		}, 160)
		return () => clearTimeout(timeout)
	}, [open, mounted])

	useEffect(() => {
		if (!open) return

		const update = () => {
			const root = rootRef.current
			if (!root) return
			const rect = root.getBoundingClientRect()
			setPosition({
				position: 'fixed',
				'--dropdown-anchor-width': `${rect.width}px`,
				...(side === 'top'
					? { bottom: window.innerHeight - rect.top + 8 }
					: { top: rect.bottom + 8 }),
				...(align === 'end'
					? { right: window.innerWidth - rect.right }
					: { left: rect.left }),
			} as CSSProperties & { '--dropdown-anchor-width': string })
		}

		update()
		window.addEventListener('resize', update)
		window.addEventListener('scroll', update, true)
		return () => {
			window.removeEventListener('resize', update)
			window.removeEventListener('scroll', update, true)
		}
	}, [open, side, align, rootRef])

	if (typeof document === 'undefined' || !mounted || !position) return null

	return createPortal(
		<div
			aria-hidden={!open}
			className={cn(
				'border-border bg-popover text-popover-foreground fixed z-[10001] flex min-w-48 flex-col gap-0.5 rounded-2xl border p-1.5 shadow-2xl shadow-black/50',
				side === 'top' ? 'origin-bottom' : 'origin-top',
				closing
					? 'pointer-events-none animate-[pop-out_160ms_ease-in_forwards]'
					: 'animate-[pop-in_160ms_ease-out]',
				className
			)}
			id={contentId}
			inert={!open}
			ref={contentRef}
			role="menu"
			style={{ ...position, ...style }}
			{...props}
		>
			{children}
		</div>,
		document.body
	)
}

export interface DropdownItemProps
	extends ButtonHTMLAttributes<HTMLButtonElement> {
	icon?: ReactNode
	shortcut?: ReactNode
	selected?: boolean
	danger?: boolean
}

export function DropdownItem({
	children,
	className,
	danger,
	icon,
	selected,
	shortcut,
	type = 'button',
	onClick,
	...props
}: DropdownItemProps) {
	const { setOpen } = useDropdown()

	return (
		<button
			className={cn(
				'smooth text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left text-[0.6875rem] font-semibold focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40',
				selected && 'bg-accent text-accent-foreground',
				danger && 'text-destructive hover:bg-destructive/10',
				className
			)}
			onClick={(event) => {
				onClick?.(event)
				setOpen(false)
			}}
			role="menuitem"
			type={type}
			{...props}
		>
			{icon ? (
				<span aria-hidden="true" className="flex shrink-0 items-center">
					{icon}
				</span>
			) : null}
			<span className="flex-1 truncate">{children}</span>
			{shortcut ? (
				<span className="text-muted-foreground/60 font-mono text-[0.625rem]">
					{shortcut}
				</span>
			) : null}
			{selected ? (
				<span aria-hidden="true" className="text-primary">
					•
				</span>
			) : null}
		</button>
	)
}

export interface DropdownMenuItemProps extends HTMLAttributes<HTMLDivElement> {
	children: ReactNode
	disabled?: boolean
}

export function DropdownMenuItem({
	children,
	className,
	disabled,
	onClick,
	...props
}: DropdownMenuItemProps) {
	const { setOpen } = useDropdown()

	return (
		<div
			aria-disabled={disabled || undefined}
			className={cn(
				'smooth text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left text-[0.6875rem] font-semibold focus-visible:outline-none',
				disabled && 'pointer-events-none opacity-40',
				className
			)}
			onClick={(event) => {
				onClick?.(event)
				if (!event.defaultPrevented) setOpen(false)
			}}
			role="menuitem"
			{...props}
		>
			<div className="min-w-0 flex-1">{children}</div>
		</div>
	)
}

export function DropdownLabel({
	className,
	...props
}: HTMLAttributes<HTMLDivElement>) {
	return (
		<div
			className={cn(
				'text-muted-foreground px-3 pt-2 pb-1 text-[0.5rem] font-semibold tracking-widest uppercase',
				className
			)}
			{...props}
		/>
	)
}

export function DropdownSeparator({
	className,
	...props
}: HTMLAttributes<HTMLDivElement>) {
	return (
		<div className={cn('bg-border/60 my-1 h-px', className)} {...props} />
	)
}

export const Dropdown = {
	Root: DropdownRoot,
	Trigger: DropdownTrigger,
	Content: DropdownContent,
	Item: DropdownItem,
	MenuItem: DropdownMenuItem,
	Label: DropdownLabel,
	Separator: DropdownSeparator,
}
