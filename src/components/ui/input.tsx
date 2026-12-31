'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import {
	type InputHTMLAttributes,
	type ReactNode,
	useId,
	useRef,
	useState,
} from 'react'
import { mtsExtended } from '@/app/fonts'
import { cn } from '@/shared/lib/cn'

interface BaseInputProps extends InputHTMLAttributes<HTMLInputElement> {
	invalid?: boolean
	label?: ReactNode
	icon?: ReactNode
}

function InputBase({
	className,
	disabled,
	icon,
	id,
	invalid,
	label,
	placeholder,
	type = 'text',
	...props
}: BaseInputProps) {
	const generatedId = useId()
	const inputId = id ?? generatedId
	const inputRef = useRef<HTMLInputElement>(null)
	const [passwordVisible, setPasswordVisible] = useState(false)

	const isPassword = type === 'password'
	const isNumber = type === 'number'
	const hasAdornment = isPassword || isNumber
	const resolvedType = isPassword && passwordVisible ? 'text' : type

	const step = (direction: 1 | -1) => {
		const input = inputRef.current
		if (!input) return
		try {
			if (direction > 0) input.stepUp()
			else input.stepDown()
		} catch {
			return
		}
		input.dispatchEvent(new Event('input', { bubbles: true }))
	}

	return (
		<div
			className={cn(
				'group relative block w-full',
				disabled && 'cursor-not-allowed'
			)}
		>
			{icon ? (
				<span
					aria-hidden="true"
					className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 z-10 flex -translate-y-1/2 items-center [&_svg]:size-4"
				>
					{icon}
				</span>
			) : null}
			<input
				aria-invalid={invalid || undefined}
				className={cn(
					'smooth bg-card placeholder:text-muted-foreground/60 focus-visible:bg-accent/40 w-full min-w-0 rounded-xl border text-[0.75rem] tabular-nums focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40',
					invalid
						? 'border-destructive/40 text-destructive focus-visible:border-destructive focus-visible:ring-destructive/20'
						: 'border-input text-foreground hover:border-ring/60 focus-visible:border-ring focus-visible:ring-ring/40',
					label ? 'h-12 pt-4 pb-1.5' : 'h-10',
					icon ? 'pl-9' : 'pl-3.5',
					hasAdornment ? 'pr-9' : 'pr-3.5',
					isPassword &&
						!passwordVisible &&
						'text-lg! tracking-widest',
					className
				)}
				disabled={disabled}
				id={inputId}
				placeholder={label ? ' ' : placeholder}
				ref={inputRef}
				type={resolvedType}
				{...props}
			/>
			{isPassword ? (
				<button
					aria-label={
						passwordVisible ? 'Скрыть пароль' : 'Показать пароль'
					}
					className="text-muted-foreground hover:text-foreground focus-visible:ring-ring absolute top-1/2 right-1.5 flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg transition-colors focus-visible:ring-2 focus-visible:outline-none"
					disabled={disabled}
					onClick={() => setPasswordVisible((visible) => !visible)}
					type="button"
				>
					<Icon
						className="size-4"
						icon={passwordVisible ? 'lucide:eye-off' : 'lucide:eye'}
					/>
				</button>
			) : null}
			{isNumber ? (
				<span className="absolute top-1/2 right-3 flex -translate-y-1/2 flex-col">
					<button
						aria-label="Увеличить"
						className="text-muted-foreground hover:text-foreground focus-visible:ring-ring flex size-4 cursor-pointer items-center justify-center rounded-md transition-colors focus-visible:ring-2 focus-visible:outline-none"
						disabled={disabled}
						onClick={() => step(1)}
						type="button"
					>
						<Icon className="size-3.5" icon="lucide:chevron-up" />
					</button>
					<button
						aria-label="Уменьшить"
						className="text-muted-foreground hover:text-foreground focus-visible:ring-ring flex size-4 cursor-pointer items-center justify-center rounded-md transition-colors focus-visible:ring-2 focus-visible:outline-none"
						disabled={disabled}
						onClick={() => step(-1)}
						type="button"
					>
						<Icon className="size-3.5" icon="lucide:chevron-down" />
					</button>
				</span>
			) : null}
			{label ? (
				<label
					className={cn(
						mtsExtended.className,
						'pointer-events-none absolute top-1/2 -translate-y-1/2 text-[0.6875rem] transition-all duration-200 ease-out',
						icon ? 'left-9' : 'left-3.5',
						invalid
							? 'text-destructive group-has-[input:focus]:text-destructive'
							: 'text-muted-foreground group-has-[input:focus]:text-foreground/70',
						'group-has-[input:focus]:top-2 group-has-[input:focus]:translate-y-0 group-has-[input:focus]:text-[0.5rem] group-has-[input:focus]:tracking-widest',
						'group-has-[input:not(:placeholder-shown)]:top-2 group-has-[input:not(:placeholder-shown)]:translate-y-0 group-has-[input:not(:placeholder-shown)]:text-[0.5rem] group-has-[input:not(:placeholder-shown)]:tracking-widest',
						disabled && 'opacity-40'
					)}
					htmlFor={inputId}
				>
					{label}
				</label>
			) : null}
		</div>
	)
}

export interface InputProps extends BaseInputProps {
	containerClass?: string
	showStepper?: boolean
}

export function Input({
	containerClass,
	showStepper: _showStepper,
	label,
	className,
	...props
}: InputProps) {
	const t = useTranslations() as unknown as ((key: string) => string) & {
		has?: (key: string) => boolean
	}

	let translatedLabel = label
	if (typeof label === 'string') {
		try {
			translatedLabel = t.has
				? t.has(label)
					? t(label)
					: label
				: t(label)
		} catch {
			translatedLabel = label
		}
	}

	return (
		<div className={cn(containerClass)}>
			<InputBase className={className} label={translatedLabel} {...props} />
		</div>
	)
}

export default Input
