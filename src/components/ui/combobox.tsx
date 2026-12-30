'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import {
	type ButtonHTMLAttributes,
	type CSSProperties,
	createContext,
	type HTMLAttributes,
	type InputHTMLAttributes,
	type ReactNode,
	useCallback,
	useContext,
	useEffect,
	useId,
	useMemo,
	useRef,
	useState,
} from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/shared/lib/cn'
import {
	type FavoriteType,
	useFavoritesStore,
} from '@/stores/useFavorites.store'

interface ComboboxContextValue {
	open: boolean
	setOpen: (open: boolean) => void
	query: string
	setQuery: (query: string) => void
	value?: string
	multiple: boolean
	selectedValues: string[]
	isSelected: (value: string) => boolean
	getLabel: (value: string) => string
	registerLabel: (value: string, label: string) => void
	highlighted?: string
	setHighlighted: (value: string | undefined) => void
	select: (value: string, label: string, focus?: boolean) => void
	clear: () => void
	inputId: string
	listId: string
	getOptionId: (value: string) => string
	contentRef: React.RefObject<HTMLDivElement | null>
	rootRef: React.RefObject<HTMLDivElement | null>
	inputRef: React.RefObject<HTMLInputElement | null>
	hasOptions: boolean
	setHasOptions: (value: boolean) => void
	emptySlot: boolean
	setEmptySlot: (value: boolean) => void
	disabled?: boolean
}

const ComboboxContext = createContext<ComboboxContextValue | null>(null)

function useCombobox() {
	const context = useContext(ComboboxContext)
	if (!context) {
		throw new Error(
			'Combobox components must be used inside <Combobox.Root>'
		)
	}
	return context
}

function normalize(value: string) {
	return value.trim().toLowerCase()
}

export interface ComboboxRootProps extends HTMLAttributes<HTMLDivElement> {
	value?: string
	defaultValue?: string
	onValueChange?: (value: string) => void
	multiple?: boolean
	values?: string[]
	defaultValues?: string[]
	onValuesChange?: (values: string[]) => void
	open?: boolean
	defaultOpen?: boolean
	onOpenChange?: (open: boolean) => void
	query?: string
	defaultQuery?: string
	onQueryChange?: (query: string) => void
	disabled?: boolean
	name?: string
	labels?: Record<string, string>
}

export function ComboboxRoot({
	value: controlledValue,
	defaultValue,
	onValueChange,
	multiple = false,
	values: controlledValues,
	defaultValues,
	onValuesChange,
	open: controlledOpen,
	defaultOpen = false,
	onOpenChange,
	query: controlledQuery,
	defaultQuery = '',
	onQueryChange,
	disabled,
	name,
	labels,
	className,
	children,
	...props
}: ComboboxRootProps) {
	const baseId = useId().replace(/[^a-zA-Z0-9_-]/g, '')
	const inputId = `combobox-${baseId}`
	const listId = `combobox-${baseId}-list`
	const rootRef = useRef<HTMLDivElement>(null)
	const contentRef = useRef<HTMLDivElement>(null)
	const inputRef = useRef<HTMLInputElement>(null)
	const [hasOptions, setHasOptions] = useState(true)
	const [emptySlot, setEmptySlot] = useState(false)

	const [internalValue, setInternalValue] = useState(defaultValue)
	const [internalValues, setInternalValues] = useState(defaultValues ?? [])
	const [internalOpen, setInternalOpen] = useState(defaultOpen)
	const [internalQuery, setInternalQuery] = useState(defaultQuery)
	const [highlighted, setHighlighted] = useState<string | undefined>()
	const [itemLabels, setItemLabels] = useState<Record<string, string>>({})

	const isValueControlled = controlledValue !== undefined
	const isValuesControlled = controlledValues !== undefined
	const value = isValueControlled ? controlledValue : internalValue
	const selectedValues = multiple
		? isValuesControlled
			? controlledValues
			: internalValues
		: value
			? [value]
			: []
	const open = controlledOpen ?? internalOpen
	const query = controlledQuery ?? internalQuery

	const setOpen = useCallback(
		(next: boolean) => {
			if (next === open) return
			if (controlledOpen === undefined) setInternalOpen(next)
			onOpenChange?.(next)
		},
		[open, controlledOpen, onOpenChange]
	)

	const setQuery = useCallback(
		(next: string) => {
			if (controlledQuery === undefined) setInternalQuery(next)
			onQueryChange?.(next)
		},
		[controlledQuery, onQueryChange]
	)

	const select = useCallback(
		(next: string, label: string, focus = true) => {
			if (multiple) {
				const isSelected = selectedValues.includes(next)
				const nextValues = isSelected
					? selectedValues.filter((item) => item !== next)
					: [...selectedValues, next]
				if (!isValuesControlled) setInternalValues(nextValues)
				onValuesChange?.(nextValues)
				setQuery('')
				setHighlighted(next)
				if (focus) {
					requestAnimationFrame(() => inputRef.current?.focus())
				}
				return
			}

			if (!isValueControlled) setInternalValue(next)
			onValueChange?.(next)
			setQuery(label)
			setHighlighted(next)
			setOpen(false)
			requestAnimationFrame(() => inputRef.current?.focus())
		},
		[
			multiple,
			selectedValues,
			isValuesControlled,
			onValuesChange,
			setQuery,
			isValueControlled,
			onValueChange,
			setOpen,
		]
	)

	const clear = useCallback(() => {
		if (multiple) {
			if (!isValuesControlled) setInternalValues([])
			onValuesChange?.([])
			setQuery('')
			setHighlighted(undefined)
			return
		}

		if (!isValueControlled) setInternalValue('')
		onValueChange?.('')
		setQuery('')
		setHighlighted(undefined)
		setOpen(false)
	}, [
		multiple,
		isValuesControlled,
		onValuesChange,
		setQuery,
		isValueControlled,
		onValueChange,
		setOpen,
	])

	const isSelected = useCallback(
		(optionValue: string) => selectedValues.includes(optionValue),
		[selectedValues]
	)

	const registerLabel = useCallback((optionValue: string, label: string) => {
		setItemLabels((labels) =>
			labels[optionValue] === label
				? labels
				: { ...labels, [optionValue]: label }
		)
	}, [])

	const getLabel = useCallback(
		(optionValue: string) =>
			itemLabels[optionValue] ?? labels?.[optionValue] ?? optionValue,
		[itemLabels, labels]
	)

	const getOptionId = useCallback(
		(optionValue: string) =>
			`${listId}-${encodeURIComponent(optionValue).replaceAll('%', '_')}`,
		[listId]
	)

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

		document.addEventListener('pointerdown', onPointerDown)
		return () => document.removeEventListener('pointerdown', onPointerDown)
	}, [open, setOpen])

	useEffect(() => {
		if (!open) return

		const frame = requestAnimationFrame(() => {
			const options = Array.from(
				contentRef.current?.querySelectorAll<HTMLElement>(
					'[role="option"]:not([aria-disabled="true"])'
				) ?? []
			)
			if (
				!options.some((option) => option.dataset.value === highlighted)
			) {
				setHighlighted(options[0]?.dataset.value)
			}
		})

		return () => cancelAnimationFrame(frame)
	}, [open, highlighted])

	return (
		<ComboboxContext.Provider
			value={{
				open,
				setOpen,
				query,
				setQuery,
				value,
				multiple,
				selectedValues,
				isSelected,
				getLabel,
				registerLabel,
				highlighted,
				setHighlighted,
				select,
				clear,
				inputId,
				listId,
				getOptionId,
				contentRef,
				rootRef,
				inputRef,
				hasOptions,
				setHasOptions,
				emptySlot,
				setEmptySlot,
				disabled,
			}}
		>
			<div
				className={cn('relative w-full', className)}
				ref={rootRef}
				{...props}
			>
				{children}
				{name ? (
					multiple ? (
						selectedValues.map((selected) => (
							<input
								key={selected}
								name={name}
								type="hidden"
								value={selected}
							/>
						))
					) : (
						<input name={name} type="hidden" value={value ?? ''} />
					)
				) : null}
			</div>
		</ComboboxContext.Provider>
	)
}

export interface ComboboxInputProps
	extends Omit<
		InputHTMLAttributes<HTMLInputElement>,
		'value' | 'defaultValue' | 'onChange'
	> {
	icon?: ReactNode
	clearable?: boolean
}

export function ComboboxInput({
	className,
	icon,
	clearable = false,
	placeholder = 'Поиск...',
	disabled,
	onKeyDown,
	...props
}: ComboboxInputProps) {
	const {
		open,
		setOpen,
		query,
		setQuery,
		multiple,
		selectedValues,
		getLabel,
		highlighted,
		setHighlighted,
		select,
		clear,
		inputId,
		listId,
		getOptionId,
		contentRef,
		inputRef,
		disabled: rootDisabled,
	} = useCombobox()

	const isDisabled = disabled ?? rootDisabled
	const clickGuardRef = useRef(0)
	const suppressFocusOpenRef = useRef(false)
	const hasSelection = selectedValues.length > 0
	const showClear = clearable && hasSelection
	const selectedKey = selectedValues.join('\u0000')
	const [chips, setChips] = useState<{ value: string; removing: boolean }[]>(
		() => selectedValues.map((value) => ({ value, removing: false }))
	)

	useEffect(() => {
		if (!multiple) return

		const current = selectedKey === '' ? [] : selectedKey.split('\u0000')
		setChips((previous) => {
			const currentSet = new Set(current)
			return [
				...current.map((value) => ({ value, removing: false })),
				...previous
					.filter((chip) => !currentSet.has(chip.value))
					.map((chip) => ({ value: chip.value, removing: true })),
			]
		})

		const timeout = setTimeout(() => {
			setChips((previous) =>
				previous.filter((chip) => current.includes(chip.value))
			)
		}, 180)

		return () => clearTimeout(timeout)
	}, [multiple, selectedKey])

	const options = () =>
		Array.from(
			contentRef.current?.querySelectorAll<HTMLElement>(
				'[role="option"]:not([aria-disabled="true"])'
			) ?? []
		)

	const move = (direction: 1 | -1) => {
		const items = options()
		if (items.length === 0) return

		const current = items.findIndex(
			(item) => item.dataset.value === highlighted
		)
		const nextIndex =
			current === -1
				? direction === 1
					? 0
					: items.length - 1
				: (current + direction + items.length) % items.length
		const next = items[nextIndex]
		const nextValue = next.dataset.value
		if (!nextValue) return
		setHighlighted(nextValue)
		next.scrollIntoView({ block: 'nearest' })
	}

	const input = (
		<input
			aria-activedescendant={
				open && highlighted ? getOptionId(highlighted) : undefined
			}
			aria-autocomplete="list"
			aria-controls={listId}
			aria-expanded={open}
			className={cn(
				'smooth text-foreground placeholder:text-muted-foreground/60 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40',
				multiple
					? 'h-6 min-w-0 flex-1 bg-transparent text-[0.75rem]'
					: 'bg-card focus-visible:bg-accent/40 border-input focus-visible:border-ring focus-visible:ring-ring/40 h-10 w-full min-w-0 rounded-xl border pr-10 pl-9 text-[0.75rem] focus-visible:ring-2',
				className
			)}
			disabled={isDisabled}
			id={inputId}
			onChange={(event) => {
				setQuery(event.target.value)
				setHighlighted(undefined)
				setOpen(true)
			}}
			onClick={() => {
				if (Date.now() < clickGuardRef.current) {
					clickGuardRef.current = 0
					return
				}
				setOpen(!open)
			}}
			onFocus={() => {
				if (suppressFocusOpenRef.current) {
					suppressFocusOpenRef.current = false
					return
				}
				if (open) return
				clickGuardRef.current = Date.now() + 250
				setOpen(true)
			}}
			onKeyDown={(event) => {
				onKeyDown?.(event)
				if (event.defaultPrevented) return

				if (event.key === 'ArrowDown') {
					event.preventDefault()
					if (!open) {
						setOpen(true)
						requestAnimationFrame(() => move(1))
					} else move(1)
					return
				}

				if (event.key === 'ArrowUp') {
					event.preventDefault()
					if (!open) {
						setOpen(true)
						requestAnimationFrame(() => move(-1))
					} else move(-1)
					return
				}

				if (event.key === 'Enter' && open) {
					const item =
						options().find(
							(option) => option.dataset.value === highlighted
						) ?? options()[0]
					if (!item) return
					event.preventDefault()
					select(
						item.dataset.value ?? '',
						item.dataset.label ?? item.dataset.value ?? ''
					)
					return
				}

				if (event.key === 'Escape') {
					event.preventDefault()
					event.stopPropagation()
					setOpen(false)
					return
				}

				if (event.key === 'Tab') setOpen(false)
			}}
			placeholder={multiple && hasSelection ? '' : placeholder}
			ref={inputRef}
			role="combobox"
			value={query}
			{...props}
		/>
	)

	const iconElement = (
		<span
			aria-hidden="true"
			className={cn(
				'text-muted-foreground pointer-events-none absolute left-3 z-10 flex -translate-y-1/2 items-center [&_svg]:size-4',
				multiple ? 'top-5' : 'top-1/2'
			)}
		>
			{icon ?? <Icon icon="lucide:search" />}
		</span>
	)

	const actions = (
		<>
			{showClear ? (
				<button
					aria-label="Очистить"
					className="text-muted-foreground hover:text-foreground focus-visible:ring-ring absolute top-1/2 right-1.5 flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg transition-colors focus-visible:ring-2 focus-visible:outline-none"
					onClick={() => {
						suppressFocusOpenRef.current = true
						clear()
						inputRef.current?.focus()
						queueMicrotask(() => {
							suppressFocusOpenRef.current = false
						})
					}}
					onMouseDown={(event) => event.preventDefault()}
					type="button"
				>
					<Icon className="size-4" icon="lucide:x" />
				</button>
			) : (
				<button
					aria-label={open ? 'Закрыть список' : 'Открыть список'}
					className="text-muted-foreground hover:text-foreground focus-visible:ring-ring absolute top-1/2 right-1.5 flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg transition-colors focus-visible:ring-2 focus-visible:outline-none"
					onClick={() => setOpen(!open)}
					onMouseDown={(event) => event.preventDefault()}
					tabIndex={-1}
					type="button"
				>
					<Icon
						className={cn(
							'size-4 transition-transform duration-200',
							open && 'rotate-180'
						)}
						icon="lucide:chevron-down"
					/>
				</button>
			)}
		</>
	)

	if (multiple) {
		return (
			<div className="relative">
				{iconElement}
				<div
					className={cn(
						'smooth bg-card border-input focus-within:bg-accent/40 focus-within:border-ring focus-within:ring-ring/40 flex min-h-10 w-full flex-wrap items-center gap-y-1 rounded-xl border py-1.5 pr-10 pl-9 focus-within:ring-2',
						isDisabled && 'cursor-not-allowed opacity-40'
					)}
				>
					{chips.map((chip) => {
						const label = getLabel(chip.value)
						return (
							<span
								className={cn(
									'bg-accent text-accent-foreground mr-1.5 inline-flex h-6 max-w-44 items-center gap-1 rounded-lg pl-2 text-[0.625rem]',
									chip.removing
										? 'pointer-events-none animate-[pop-out_160ms_ease-in_forwards]'
										: 'animate-[pop-in_160ms_ease-out]'
								)}
								key={chip.value}
							>
								<span className="truncate">{label}</span>
								<button
									aria-label={`Убрать ${label}`}
									className="hover:bg-background/40 focus-visible:ring-ring flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors focus-visible:ring-2 focus-visible:outline-none"
									onClick={(event) => {
										event.stopPropagation()
										select(chip.value, label, false)
									}}
									onMouseDown={(event) =>
										event.preventDefault()
									}
									type="button"
								>
									<Icon className="size-3" icon="lucide:x" />
								</button>
							</span>
						)
					})}
					{input}
				</div>
				{actions}
			</div>
		)
	}

	return (
		<div className="relative">
			{iconElement}
			{input}
			{actions}
		</div>
	)
}

export interface ComboboxContentProps extends HTMLAttributes<HTMLDivElement> {}

export function ComboboxContent({
	className,
	style,
	children,
	...props
}: ComboboxContentProps) {
	const {
		open,
		query,
		multiple,
		listId,
		contentRef,
		rootRef,
		hasOptions,
		setHasOptions,
		emptySlot,
	} = useCombobox()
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
			const estimatedHeight = 264
			const openUp =
				rect.bottom + 8 + estimatedHeight > window.innerHeight &&
				rect.top > estimatedHeight + 8

			setPosition({
				position: 'fixed',
				left: rect.left,
				width: rect.width,
				...(openUp
					? { bottom: window.innerHeight - rect.top + 8 }
					: { top: rect.bottom + 8 }),
			})
		}

		update()
		window.addEventListener('resize', update)
		window.addEventListener('scroll', update, true)
		return () => {
			window.removeEventListener('resize', update)
			window.removeEventListener('scroll', update, true)
		}
	}, [open, rootRef])

	useEffect(() => {
		if (!open) return

		const frame = requestAnimationFrame(() => {
			setHasOptions(
				Boolean(contentRef.current?.querySelector('[role="option"]'))
			)
		})

		return () => cancelAnimationFrame(frame)
	}, [open, setHasOptions, contentRef])

	if (typeof document === 'undefined' || !mounted || !position) return null

	return createPortal(
		<div
			aria-hidden={!open}
			aria-multiselectable={multiple || undefined}
			className={cn(
				'border-border bg-popover text-popover-foreground fixed z-[10001] flex max-h-64 flex-col gap-0.5 overflow-y-auto rounded-2xl border p-1.5 shadow-2xl shadow-black/50',
				closing
					? 'pointer-events-none animate-[pop-out_160ms_ease-in_forwards]'
					: 'animate-[pop-in_160ms_ease-out]',
				!mounted && 'hidden',
				className
			)}
			id={listId}
			inert={!open}
			onMouseDown={(event) => event.preventDefault()}
			ref={contentRef}
			role="listbox"
			style={{ ...position, ...style }}
			{...props}
		>
			{!hasOptions && !emptySlot ? (
				<div className="text-muted-foreground animate-[fade-in_120ms_ease-out] px-3 py-6 text-center text-[0.625rem] font-semibold">
					Ничего не найдено
				</div>
			) : null}
			{children}
		</div>,
		document.body
	)
}

export interface ComboboxItemProps
	extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'value'> {
	value: string
	label?: string
	keywords?: string
	icon?: ReactNode
}

export function ComboboxItem({
	value,
	label,
	keywords,
	icon,
	className,
	children,
	disabled,
	onClick,
	onMouseEnter,
	...props
}: ComboboxItemProps) {
	const {
		query,
		isSelected,
		highlighted,
		setHighlighted,
		select,
		getOptionId,
		registerLabel,
	} = useCombobox()

	const text = label ?? (typeof children === 'string' ? children : value)
	const haystack = normalize(`${text} ${value} ${keywords ?? ''}`)
	const visible =
		normalize(query) === '' || haystack.includes(normalize(query))

	useEffect(() => {
		registerLabel(value, text)
	}, [registerLabel, text, value])

	if (!visible) return null

	const isItemSelected = isSelected(value)
	const isHighlighted = highlighted === value

	return (
		<button
			aria-disabled={disabled || undefined}
			aria-selected={isItemSelected}
			className={cn(
				'smooth text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left text-[0.6875rem] font-semibold focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40',
				isItemSelected && 'text-foreground',
				isHighlighted && 'bg-accent text-accent-foreground',
				className
			)}
			data-label={text}
			data-value={value}
			disabled={disabled}
			id={getOptionId(value)}
			onClick={(event) => {
				onClick?.(event)
				select(value, text)
			}}
			onMouseEnter={(event) => {
				onMouseEnter?.(event)
				setHighlighted(value)
			}}
			role="option"
			tabIndex={-1}
			type="button"
			{...props}
		>
			{icon ? (
				<span aria-hidden="true" className="flex shrink-0 items-center">
					{icon}
				</span>
			) : null}
			<span className="flex-1 truncate">{children ?? text}</span>
			<Icon
				aria-hidden="true"
				className={cn(
					'text-primary size-3.5 shrink-0 transition-all duration-200 ease-out',
					isItemSelected
						? 'scale-100 opacity-100'
						: 'scale-0 opacity-0'
				)}
				icon="lucide:check"
			/>
		</button>
	)
}

export interface ComboboxEmptyProps extends HTMLAttributes<HTMLDivElement> {}

export function ComboboxEmpty({
	className,
	children,
	...props
}: ComboboxEmptyProps) {
	const { hasOptions, setEmptySlot } = useCombobox()

	useEffect(() => {
		setEmptySlot(true)
		return () => setEmptySlot(false)
	}, [setEmptySlot])

	if (hasOptions) return null

	return (
		<div
			className={cn(
				'text-muted-foreground px-3 py-6 text-center text-[0.625rem] font-semibold',
				className
			)}
			{...props}
		>
			{children ?? 'Ничего не найдено'}
		</div>
	)
}

export function ComboboxLabel({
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

export function ComboboxSeparator({
	className,
	...props
}: HTMLAttributes<HTMLDivElement>) {
	return (
		<div className={cn('bg-border/60 my-1 h-px', className)} {...props} />
	)
}

const UiCombobox = {
	Root: ComboboxRoot,
	Input: ComboboxInput,
	Content: ComboboxContent,
	Item: ComboboxItem,
	Empty: ComboboxEmpty,
	Label: ComboboxLabel,
	Separator: ComboboxSeparator,
}

export interface ComboboxOption {
	value: string
	label: string
	disabled?: boolean
	type?: 'option' | 'header'
}

interface ComboboxBaseProps {
	options: ComboboxOption[]
	placeholder?: string
	searchPlaceholder?: string
	emptyText?: string
	translateOptions?: boolean
	clearable?: boolean
	favoriteType?: FavoriteType
	className?: string
	disabled?: boolean
	zIndex?: number
}

interface ComboboxSingleProps extends ComboboxBaseProps {
	multiple?: false
	value?: string
	onValueChange?: (value: string) => void
}

interface ComboboxMultipleProps extends ComboboxBaseProps {
	multiple: true
	values?: string[]
	onValuesChange?: (values: string[]) => void
	maxSelected?: number
	maxTagCount?: number
}

export type ComboboxProps = ComboboxSingleProps | ComboboxMultipleProps

export function Combobox(props: ComboboxProps) {
	const {
		options,
		placeholder = 'ui.combobox.default.placeholder',
		emptyText = 'ui.combobox.default.search.notFound',
		translateOptions = true,
		clearable = false,
		favoriteType,
		className,
		disabled = false,
		zIndex,
	} = props
	const t = useTranslations() as unknown as ((key: string) => string) & {
		has?: (key: string) => boolean
	}
	const translate = useCallback(
		(key: string) => (t.has ? (t.has(key) ? t(key) : key) : t(key)),
		[t]
	)
	const [internalValues, setInternalValues] = useState<string[]>([])

	const favorites = useFavoritesStore((state) => state.favorites)
	const favoriteValues = useMemo(
		() =>
			new Set(
				favorites
					.filter((favorite) => favorite.type === favoriteType)
					.map((favorite) => favorite.itemId)
			),
		[favorites, favoriteType]
	)

	const sortedOptions = useMemo(() => {
		if (!favoriteType) return options
		const result: ComboboxOption[] = []
		let group: ComboboxOption[] = []
		const appendGroup = () => {
			group.sort(
				(a, b) =>
					Number(favoriteValues.has(b.value)) -
					Number(favoriteValues.has(a.value))
			)
			result.push(...group)
			group = []
		}
		for (const option of options) {
			if (option.type === 'header') {
				appendGroup()
				result.push(option)
			} else {
				group.push(option)
			}
		}
		appendGroup()
		return result
	}, [options, favoriteType, favoriteValues])

	const optionLabel = (label: string) =>
		translateOptions ? translate(label) : label

	const optionLabels = useMemo(() => {
		const labels: Record<string, string> = {}
		for (const option of sortedOptions) {
			if (option.type === 'header') continue
			labels[option.value] = translateOptions
				? translate(option.label)
				: option.label
		}
		return labels
	}, [sortedOptions, translateOptions, translate])

	const translateMaybe = (key?: string) =>
		key === undefined ? undefined : translate(key)

	const isMultiple = props.multiple === true
	const values = isMultiple ? (props.values ?? internalValues) : undefined
	const maxSelected = isMultiple ? props.maxSelected : undefined

	const handleValuesChange = (next: string[]) => {
		if (!isMultiple) return
		const current = props.values ?? internalValues
		if (
			typeof maxSelected === 'number' &&
			next.length > maxSelected &&
			next.length > current.length
		) {
			return
		}
		if (props.values === undefined) setInternalValues(next)
		props.onValuesChange?.(next)
	}

	const content = (
		<>
			<UiCombobox.Input
				clearable={clearable}
				placeholder={translateMaybe(placeholder)}
			/>
			<UiCombobox.Content
				style={zIndex === undefined ? undefined : { zIndex }}
			>
				{sortedOptions.map((option) => {
					const label = optionLabel(option.label)
					if (option.type === 'header') {
						return (
							<UiCombobox.Label key={`header-${option.value}`}>
								{label}
							</UiCombobox.Label>
						)
					}
					const isSelected = values?.includes(option.value) ?? false
					const optionDisabled =
						option.disabled ||
						(typeof maxSelected === 'number' &&
							maxSelected > 0 &&
							values !== undefined &&
							values.length >= maxSelected &&
							!isSelected)
					return (
						<UiCombobox.Item
							disabled={optionDisabled}
							key={option.value}
							label={label}
							value={option.value}
						>
							{label}
						</UiCombobox.Item>
					)
				})}
				<UiCombobox.Empty>{translateMaybe(emptyText)}</UiCombobox.Empty>
			</UiCombobox.Content>
		</>
	)

	if (isMultiple) {
		return (
			<UiCombobox.Root
				className={className}
				disabled={disabled}
				labels={optionLabels}
				multiple
				onValuesChange={handleValuesChange}
				values={values}
			>
				{content}
			</UiCombobox.Root>
		)
	}

	const singleProps = props as ComboboxSingleProps
	return (
		<UiCombobox.Root
			className={className}
			disabled={disabled}
			labels={optionLabels}
			onValueChange={singleProps.onValueChange}
			value={singleProps.value}
		>
			{content}
		</UiCombobox.Root>
	)
}
