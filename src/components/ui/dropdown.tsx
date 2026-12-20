'use client'

import {
	type ButtonHTMLAttributes,
	createContext,
	type HTMLAttributes,
	type ReactNode,
	useContext,
	useEffect,
	useId,
	useRef,
	useState,
} from 'react'
import { cn } from '@/shared/lib/cn'

interface DropdownContextValue {
	open: boolean
	setOpen: (open: boolean) => void
	contentId: string
}

const DropdownContext = createContext<DropdownContextValue | null>(null)

function useDropdown() {
	const context = useContext(DropdownContext)
	if (!context) {
		throw new Error('Dropdown components must be used inside <Dropdown>')
	}
	return context
}

export interface DropdownProps {
	children: ReactNode
	className?: string
	defaultOpen?: boolean
}

export function Dropdown({
	children,
	className,
	defaultOpen = false,
}: DropdownProps) {
	const [open, setOpen] = useState(defaultOpen)
	const contentId = useId()
	const rootRef = useRef<HTMLDivElement>(null)

	useEffect(() => {
		if (!open) return

		const onPointerDown = (event: PointerEvent) => {
			if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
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
		<DropdownContext.Provider value={{ open, setOpen, contentId }}>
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
	children,
	...props
}: DropdownContentProps) {
	const { open, contentId } = useDropdown()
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
		}, 160)
		return () => clearTimeout(timeout)
	}, [open, mounted])

	if (!mounted) return null

	return (
		<div
			aria-hidden={!open}
			className={cn(
				'border-border bg-popover text-popover-foreground absolute z-50 flex min-w-48 flex-col gap-0.5 rounded-2xl border p-1.5 shadow-2xl shadow-black/50',
				side === 'top'
					? 'bottom-full mb-2 origin-bottom'
					: 'top-full mt-2 origin-top',
				align === 'end' ? 'right-0' : 'left-0',
				closing
					? 'pointer-events-none animate-[pop-out_160ms_ease-in_forwards]'
					: 'animate-[pop-in_160ms_ease-out]',
				className
			)}
			id={contentId}
			inert={!open}
			role="menu"
			{...props}
		>
			{children}
		</div>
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
				'smooth text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left font-[Unbounded] text-[0.6875rem] font-light focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40',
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

export function DropdownLabel({
	className,
	...props
}: HTMLAttributes<HTMLDivElement>) {
	return (
		<div
			className={cn(
				'text-muted-foreground px-3 pt-2 pb-1 font-[Unbounded] text-[0.5rem] tracking-widest uppercase',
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
