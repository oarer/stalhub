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

interface ModalContextValue {
	isOpen: boolean
	open: () => void
	close: () => void
}

const ModalContext = createContext<ModalContextValue | null>(null)

function useModal() {
	const context = useContext(ModalContext)
	if (!context)
		throw new Error('Modal components must be used inside <Modal.Root>')
	return context
}

export interface ModalRootProps {
	children: ReactNode
	defaultOpen?: boolean
	open?: boolean
	onOpenChange?: (open: boolean) => void
}

export function ModalRoot({
	children,
	defaultOpen = false,
	open: controlledOpen,
	onOpenChange,
}: ModalRootProps) {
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
		<ModalContext.Provider value={{ isOpen, open, close }}>
			{children}
		</ModalContext.Provider>
	)
}

export interface ModalTriggerProps
	extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'className'> {
	children: ReactNode
	className?: string
	variant?: ButtonVariant
	asChild?: boolean
}

export function ModalTrigger({
	children,
	className,
	variant = 'outline',
	asChild = false,
	...props
}: ModalTriggerProps) {
	const { open } = useModal()
	if (asChild) {
		return (
			<Slot className={cn('font-medium', className)} onClick={open}>
				{children}
			</Slot>
		)
	}
	return (
		<Button
			{...props}
			className={cn('font-medium', className)}
			onClick={(event) => {
				props.onClick?.(event)
				open()
			}}
			variant={variant}
		>
			{children}
		</Button>
	)
}

export interface ModalContentProps {
	children: ReactNode
	className?: string
	fullScreen?: boolean
	background?: string
	align?: 'center' | 'top'
	closeOnBackdrop?: boolean
}

export function ModalContent({
	children,
	className,
	fullScreen = true,
	background,
	align = 'center',
	closeOnBackdrop = true,
}: ModalContentProps) {
	const { isOpen, close } = useModal()
	const [mounted, setMounted] = useState(isOpen)
	const [closing, setClosing] = useState(false)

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
		const onKey = (event: KeyboardEvent) => {
			if (event.key === 'Escape') close()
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

	return createPortal(
		<div
			className={cn(
				'fixed inset-0 z-[9999] flex justify-center',
				align === 'top' ? 'items-start' : 'items-center',
				fullScreen ? 'pt-0 sm:pt-20' : 'px-2 pt-16 sm:pt-20'
			)}
		>
			<button
				aria-label="Закрыть"
				className={cn(
					'bg-background/70 absolute inset-0 cursor-default backdrop-blur-sm',
					closing
						? 'animate-[fade-out_180ms_ease-in_forwards]'
						: 'animate-[fade-in_180ms_ease-out]',
					background
				)}
				onClick={closeOnBackdrop ? close : undefined}
				tabIndex={-1}
				type="button"
			/>
			<div
				aria-modal="true"
				className={cn(
					'border-border bg-card relative z-10 pb-4',
					closing
						? 'animate-[pop-out_180ms_ease-in_forwards]'
						: 'animate-[pop-in_200ms_ease-out]',
					fullScreen
						? 'h-dvh w-screen rounded-none border-transparent px-4 shadow-none sm:h-auto sm:rounded-2xl sm:border sm:px-6 sm:shadow-2xl'
						: 'w-full rounded-2xl border px-6 shadow-2xl',
					className
				)}
				role="dialog"
			>
				{children}
				<Button
					aria-label="Закрыть модальное окно"
					className="absolute top-4 right-4 rounded-full"
					onClick={close}
					size="icon-sm"
					variant="ghost"
				>
					<Icon className="text-lg" icon="lucide:x" />
				</Button>
			</div>
		</div>,
		document.body
	)
}

export function ModalHeader({ children, className }: ModalContentProps) {
	return (
		<div
			className={cn('flex items-center justify-between py-4', className)}
		>
			<div className="min-w-0 flex-1">{children}</div>
		</div>
	)
}

export function ModalTitle({ children, className }: ModalContentProps) {
	return (
		<h2
			className={cn(
				'text-foreground font-[Unbounded] text-sm font-normal',
				className
			)}
		>
			{children}
		</h2>
	)
}

export function ModalDescription({ children, className }: ModalContentProps) {
	return (
		<p
			className={cn(
				'text-muted-foreground mt-1 text-[0.6875rem] font-light',
				className
			)}
		>
			{children}
		</p>
	)
}

export function ModalBody({ children, className }: ModalContentProps) {
	return (
		<div className={cn('pb-4 text-[0.75rem]', className)}>{children}</div>
	)
}

export function ModalFooter({ children, className }: ModalContentProps) {
	return (
		<div
			className={cn(
				'flex items-center justify-end gap-3 py-3 pt-0',
				className
			)}
		>
			{children}
		</div>
	)
}

export interface ModalActionProps {
	children: ReactNode
	className?: string
	variant?: ButtonVariant
	onClick?: (event: React.MouseEvent<HTMLButtonElement>) => unknown
	closeOnClick?: boolean
	disabled?: boolean
	asChild?: boolean
}

export function ModalAction({
	children,
	className,
	variant = 'primary',
	onClick,
	disabled = false,
	closeOnClick,
	asChild = false,
}: ModalActionProps) {
	const { close } = useModal()
	const [loading, setLoading] = useState(false)

	const handleClick = async (event: React.MouseEvent<HTMLButtonElement>) => {
		if (!onClick) {
			if (closeOnClick) close()
			return
		}
		setLoading(true)
		try {
			await onClick(event)
			if (closeOnClick) close()
		} finally {
			setLoading(false)
		}
	}

	if (asChild) {
		return (
			<Slot
				className={cn('px-4', className)}
				onClick={(event) => {
					void handleClick(event as React.MouseEvent<HTMLButtonElement>)
				}}
			>
				{children}
			</Slot>
		)
	}

	return (
		<Button
			className={cn('px-4', className)}
			disabled={disabled || loading}
			onClick={handleClick}
			variant={variant}
		>
			{loading ? (
				<Icon className="animate-spin" icon="lucide:loader-circle" />
			) : null}
			{children}
		</Button>
	)
}

export function ModalClose({
	children,
	className,
	variant = 'ghost',
	...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
	children: ReactNode
	className?: string
	variant?: ButtonVariant
}) {
	const { close } = useModal()
	return (
		<Button
			{...props}
			className={cn('px-4', className)}
			onClick={(event) => {
				props.onClick?.(event)
				close()
			}}
			variant={variant}
		>
			{children}
		</Button>
	)
}

export const Modal = {
	Root: ModalRoot,
	Trigger: ModalTrigger,
	Content: ModalContent,
	Header: ModalHeader,
	Title: ModalTitle,
	Description: ModalDescription,
	Body: ModalBody,
	Footer: ModalFooter,
	Close: ModalClose,
	Action: ModalAction,
}
