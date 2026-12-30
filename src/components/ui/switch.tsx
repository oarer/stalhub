'use client'

import { type ButtonHTMLAttributes, useId, useState } from 'react'
import { cn } from '@/shared/lib/cn'

export type SwitchSize = 'sm' | 'md' | 'lg'
export type SwitchVariant = 'default' | 'outline'

const trackSizes: Record<SwitchSize, string> = {
	sm: 'h-5 w-9',
	md: 'h-6 w-11',
	lg: 'h-7 w-14',
}

const thumbSizes: Record<SwitchSize, string> = {
	sm: 'size-3.5 data-[checked=true]:translate-x-4',
	md: 'size-4.5 data-[checked=true]:translate-x-5',
	lg: 'size-5.5 data-[checked=true]:translate-x-7',
}

const trackVariants: Record<SwitchVariant, string> = {
	default: 'bg-secondary data-[checked=true]:bg-primary/30',
	outline:
		'border-2 border-border bg-transparent data-[checked=true]:border-primary',
}

export interface SwitchProps
	extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
	checked?: boolean
	defaultChecked?: boolean
	onCheckedChange?: (checked: boolean) => void
	label?: string
	required?: boolean
	size?: SwitchSize
	variant?: SwitchVariant
}

export function Switch({
	checked: controlledChecked,
	defaultChecked = false,
	onCheckedChange,
	disabled = false,
	id,
	name,
	value,
	required = false,
	className,
	label,
	size = 'md',
	variant = 'default',
	...props
}: SwitchProps) {
	const generatedId = useId()
	const controlId = id ?? generatedId
	const [internalChecked, setInternalChecked] = useState(defaultChecked)
	const isControlled = controlledChecked !== undefined
	const checked = isControlled ? controlledChecked : internalChecked

	const toggle = () => {
		if (disabled) return
		const next = !checked
		if (!isControlled) setInternalChecked(next)
		onCheckedChange?.(next)
	}

	const control = (
		<>
			<button
				aria-checked={checked}
				aria-label={label}
				className={cn(
					'focus-visible:ring-ring focus-visible:ring-offset-background relative inline-flex shrink-0 items-center rounded-full p-0.5 transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none',
					trackSizes[size],
					trackVariants[variant],
					disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
					className
				)}
				data-checked={checked}
				disabled={disabled}
				id={controlId}
				onClick={toggle}
				role="switch"
				type="button"
				value={value}
				{...props}
			>
				<span
					aria-hidden="true"
					className={cn(
						'bg-muted-foreground data-[checked=true]:bg-primary pointer-events-none block rounded-full shadow-md transition-transform duration-200 ease-in-out',
						thumbSizes[size]
					)}
					data-checked={checked}
				/>
			</button>
			{name ? (
				<input
					checked={checked}
					className="absolute h-0 w-0 opacity-0"
					name={name}
					readOnly
					required={required}
					tabIndex={-1}
					type="checkbox"
				/>
			) : null}
		</>
	)

	if (!label) return control

	return (
		<div className="flex items-center gap-3">
			{control}
			<label
				className={cn(
					'cursor-pointer text-xs leading-none select-none',
					disabled && 'cursor-not-allowed opacity-50'
				)}
				htmlFor={controlId}
			>
				{label}
			</label>
		</div>
	)
}
