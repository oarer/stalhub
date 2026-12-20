'use client'

import {
	createContext,
	type HTMLAttributes,
	type ReactNode,
	useCallback,
	useContext,
	useState,
} from 'react'
import { cn } from '@/shared/lib/cn'

interface TabsContextValue {
	value: string
	onValueChange: (value: string) => void
}

const TabsContext = createContext<TabsContextValue | null>(null)

function useTabs() {
	const context = useContext(TabsContext)
	if (!context)
		throw new Error('Tabs components must be used inside <Tabs.Root>')
	return context
}

export interface TabsRootProps extends HTMLAttributes<HTMLDivElement> {
	defaultValue?: string
	value?: string
	onValueChange?: (value: string) => void
}

export function TabsRoot({
	defaultValue,
	value,
	onValueChange,
	className,
	children,
	...props
}: TabsRootProps) {
	const [internalValue, setInternalValue] = useState(defaultValue ?? '')
	const isControlled = value !== undefined
	const currentValue = isControlled ? value : internalValue

	const handleValueChange = useCallback(
		(next: string) => {
			if (!isControlled) setInternalValue(next)
			onValueChange?.(next)
		},
		[isControlled, onValueChange]
	)

	return (
		<TabsContext.Provider
			value={{ value: currentValue, onValueChange: handleValueChange }}
		>
			<div className={cn(className)} {...props}>
				{children}
			</div>
		</TabsContext.Provider>
	)
}

export function TabsList({
	className,
	...props
}: HTMLAttributes<HTMLDivElement>) {
	return (
		<div
			className={cn(
				'bg-card/50 border-border flex w-full items-center gap-1 rounded-2xl border p-1.5 backdrop-blur-sm',
				className
			)}
			role="tablist"
			{...props}
		/>
	)
}

export interface TabsTriggerProps
	extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	value: string
}

export function TabsTrigger({
	className,
	value,
	children,
	disabled,
	...props
}: TabsTriggerProps) {
	const context = useTabs()
	const isActive = context.value === value

	return (
		<button
			aria-selected={isActive}
			className={cn(
				'smooth focus-visible:ring-ring inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-1.5 font-[Unbounded] text-[0.6875rem] font-light select-none focus-visible:ring-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50',
				isActive
					? 'bg-accent text-foreground shadow-sm'
					: 'text-muted-foreground hover:text-foreground',
				className
			)}
			data-state={isActive ? 'active' : 'inactive'}
			disabled={disabled}
			onClick={() => context.onValueChange(value)}
			role="tab"
			type="button"
			{...props}
		>
			{children}
		</button>
	)
}

export interface TabsContentProps extends HTMLAttributes<HTMLDivElement> {
	value: string
	children?: ReactNode
}

export function TabsContent({
	className,
	value,
	children,
	...props
}: TabsContentProps) {
	const context = useTabs()
	if (context.value !== value) return null

	return (
		<div
			className={cn(
				'focus-visible:ring-ring mt-4 rounded-xl focus-visible:ring-2 focus-visible:outline-none',
				className
			)}
			role="tabpanel"
			{...props}
		>
			{children}
		</div>
	)
}

export const Tabs = {
	Root: TabsRoot,
	List: TabsList,
	Trigger: TabsTrigger,
	Content: TabsContent,
}
