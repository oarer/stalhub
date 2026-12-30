'use client'

import { useTranslations } from 'next-intl'
import { useCallback, useMemo, useState } from 'react'
import { Combobox as UiCombobox } from '@/components/ui'
import {
	type FavoriteType,
	useFavoritesStore,
} from '@/stores/useFavorites.store'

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
