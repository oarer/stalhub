'use client'

import { Icon } from '@iconify/react'
import { type ButtonHTMLAttributes, useState } from 'react'
import { cn } from '@/shared/lib/cn'

export type CheckboxSize = 'xs' | 'sm' | 'md' | 'lg'
export type CheckboxVariant = 'default' | 'outline'

const sizes: Record<CheckboxSize, string> = {
	xs: 'size-3 rounded',
	sm: 'size-4 rounded',
	md: 'size-5 rounded-md',
	lg: 'size-6 rounded-md',
}

const iconSizes: Record<CheckboxSize, string> = {
	xs: 'size-2',
	sm: 'size-2.5',
	md: 'size-3.5',
	lg: 'size-4',
}

const variants: Record<CheckboxVariant, string> = {
	default: 'border-input hover:border-primary/50',
	outline: 'border-border hover:bg-accent/40',
}

export interface CheckboxProps
	extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
	checked?: boolean
	defaultChecked?: boolean
	onCheckedChange?: (checked: boolean) => void
	label?: string
	description?: string
	filled?: boolean
	required?: boolean
	showCheckmark?: boolean
	size?: CheckboxSize
	variant?: CheckboxVariant
}

export function Checkbox({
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
	description,
	size = 'md',
	variant = 'default',
	filled,
	showCheckmark = true,
	...props
}: CheckboxProps) {
	const [internalChecked, setInternalChecked] = useState(defaultChecked)
	const isControlled = controlledChecked !== undefined
	const checked = isControlled ? controlledChecked : internalChecked
	const shouldFill = filled ?? true

	const toggle = () => {
		if (disabled) return
		const next = !checked
		if (!isControlled) setInternalChecked(next)
		onCheckedChange?.(next)
	}

	const checkbox = (
		<>
			<button
				aria-checked={checked}
				className={cn(
					'focus-visible:ring-ring focus-visible:ring-offset-background relative flex shrink-0 items-center justify-center border-2 transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none',
					sizes[size],
					checked
						? shouldFill
							? 'border-primary bg-primary text-primary-foreground'
							: 'border-primary text-primary'
						: variants[variant],
					disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
					className
				)}
				data-checked={checked}
				disabled={disabled}
				id={id}
				onClick={toggle}
				role="checkbox"
				type="button"
				{...props}
			>
				{showCheckmark ? (
					<Icon
						aria-hidden="true"
						className={cn(
							'block transition-all duration-200',
							iconSizes[size],
							checked ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
						)}
						icon="lucide:check"
					/>
				) : null}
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
					value={value}
				/>
			) : null}
		</>
	)

	if (!label && !description) return checkbox

	return (
		<div
			className={cn(
				'flex cursor-pointer items-center gap-3',
				disabled && 'cursor-not-allowed opacity-50'
			)}
			onClick={(event) => {
				if ((event.target as Element).closest('[role="checkbox"]'))
					return
				toggle()
			}}
		>
			{checkbox}
			<div className="flex flex-col gap-1">
				{label ? (
					<span className="text-foreground text-xs select-none">
						{label}
					</span>
				) : null}
				{description ? (
					<p className="text-muted-foreground text-[0.6875rem]">
						{description}
					</p>
				) : null}
			</div>
		</div>
	)
}
