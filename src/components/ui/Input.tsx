import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import type { InputHTMLAttributes } from 'react'
import { useEffect, useId, useRef, useState } from 'react'
import { cn } from '@/lib/cn'

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> & {
	label?: string
	containerClass?: string
	onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void
	showStepper?: boolean
}

export default function Input({
	className,
	containerClass,
	type = 'text',
	value,
	onChange,
	onBlur,
	onKeyDown: propOnKeyDown,
	step,
	min,
	max,
	id: propId,
	placeholder: propPlaceholder,
	label,
	showStepper = true,
	...rest
}: Props) {
	const [showPassword, setShowPassword] = useState(false)
	const [draftValue, setDraftValue] = useState(String(value ?? ''))
	const inputRef = useRef<HTMLInputElement | null>(null)

	const lastValidValue = useRef(String(value ?? ''))

	const reactId = useId()
	const id = propId ?? `floating_${reactId}`
	const t = useTranslations()

	useEffect(() => {
		const v = String(value ?? '')
		setDraftValue(v)
		lastValidValue.current = v
	}, [value])

	const togglePassword = () => setShowPassword((s) => !s)

	const isValidNumber = (raw: string) => {
		if (raw === '') return true

		if (!/^-?\d*(\.\d*)?$/.test(raw)) return false

		const num = Number(raw)
		if (Number.isNaN(num)) return false

		if (min !== undefined && num < Number(min)) return false
		if (max !== undefined && num > Number(max)) return false

		return true
	}

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const raw = e.target.value

		setDraftValue(raw)

		if (type === 'number') {
			if (!isValidNumber(raw)) return
			lastValidValue.current = raw
		} else {
			lastValidValue.current = raw
		}

		onChange?.(e)
	}

	const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
		if (type === 'number') {
			const raw = e.target.value

			if (raw !== '') {
				let normalized = String(Number(raw))

				if (min !== undefined) {
					normalized = String(
						Math.max(Number(normalized), Number(min))
					)
				}

				if (max !== undefined) {
					normalized = String(
						Math.min(Number(normalized), Number(max))
					)
				}

				setDraftValue(normalized)
				lastValidValue.current = normalized

				onChange?.({
					...e,
					target: { ...e.target, value: normalized },
				} as React.ChangeEvent<HTMLInputElement>)
			}
		}

		onBlur?.(e)
	}

	const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
		if (e.key === 'Enter') {
			e.preventDefault()
			inputRef.current?.blur()
			return
		}

		if (e.key === 'Escape') {
			e.preventDefault()

			setDraftValue(lastValidValue.current)

			if (inputRef.current) {
				inputRef.current.value = lastValidValue.current
			}

			inputRef.current?.blur()
		}
	}

	const handleStep = (direction: 'up' | 'down') => {
		if (!inputRef.current) return

		if (direction === 'up') inputRef.current.stepUp()
		else inputRef.current.stepDown()

		const nextValue = inputRef.current.value

		setDraftValue(nextValue)
		lastValidValue.current = nextValue

		onChange?.({
			target: inputRef.current,
		} as React.ChangeEvent<HTMLInputElement>)
	}

	const computedPlaceholder = propPlaceholder ?? (label ? ' ' : undefined)

	return (
		<div className={cn('relative', containerClass)}>
			<input
				{...rest}
				className={cn(
					`peer border-muted bg-card text-foreground placeholder:text-muted-foreground w-full rounded-lg border-2 px-2.5 py-1 font-medium transition-all duration-500 ease-in-out outline-none disabled:cursor-not-allowed disabled:opacity-50`,
					label && 'pt-3',
					type === 'number' && `font-mono text-sm font-semibold`,
					className
				)}
				id={id}
				max={max}
				min={min}
				onBlur={handleBlur}
				onChange={handleChange}
				onKeyDown={propOnKeyDown ?? handleKeyDown}
				placeholder={computedPlaceholder}
				ref={inputRef}
				step={step}
				type={type === 'password' && showPassword ? 'text' : type}
				value={draftValue}
			/>

			{label && (
				<label
					className="text-muted-foreground peer-placeholder-shown:text-muted-foreground peer-focus:text-muted-foreground pointer-events-none absolute inset-s-1 top-2 z-10 origin-left -translate-y-2.5 scale-75 transform px-2 text-sm font-medium duration-300 peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:scale-100 peer-focus:top-2 peer-focus:-translate-y-2.5 peer-focus:scale-75 peer-focus:px-2"
					htmlFor={id}
				>
					{t(label)}
				</label>
			)}

			{type === 'number' && showStepper && (
				<div className="absolute top-1/2 right-2 flex -translate-y-1/2 flex-col">
					<button
						aria-label="increase"
						className="text-muted-foreground hover:text-foreground flex cursor-pointer items-center justify-center duration-500"
						onClick={() => handleStep('up')}
						type="button"
					>
						<Icon icon="lucide:chevron-up" />
					</button>

					<button
						aria-label="decrease"
						className="text-muted-foreground hover:text-foreground flex cursor-pointer items-center justify-center duration-500"
						onClick={() => handleStep('down')}
						type="button"
					>
						<Icon icon="lucide:chevron-down" />
					</button>
				</div>
			)}

			{type === 'password' && (
				<button
					className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer"
					onClick={togglePassword}
					type="button"
				>
					<div className="relative h-5 w-5">
						<Icon
							className={`absolute inset-0 transition-opacity duration-300 ${
								showPassword ? 'opacity-0' : 'opacity-100'
							}`}
							icon="lucide:eye"
						/>
						<Icon
							className={`absolute inset-0 transition-opacity duration-300 ${
								showPassword ? 'opacity-100' : 'opacity-0'
							}`}
							icon="lucide:eye-off"
						/>
					</div>
				</button>
			)}
		</div>
	)
}
