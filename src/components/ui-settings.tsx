'use client'

import {
	createContext,
	type ReactNode,
	useCallback,
	useContext,
	useEffect,
	useState,
} from 'react'

export type TextSize = 'sm' | 'md' | 'lg' | 'xl'

export interface UiSettings {
	textSize: TextSize
	readability: boolean
}

export const UI_SETTINGS_STORAGE_KEY = 'ui-settings'

const DEFAULT_SETTINGS: UiSettings = {
	textSize: 'md',
	readability: false,
}

function isTextSize(value: unknown): value is TextSize {
	return value === 'sm' || value === 'md' || value === 'lg' || value === 'xl'
}

export function applyUiSettings(settings: UiSettings) {
	const root = document.documentElement
	root.setAttribute('data-ui-text-size', settings.textSize)
	if (settings.readability) root.setAttribute('data-ui-readability', 'high')
	else root.removeAttribute('data-ui-readability')
}

function readStoredSettings(): UiSettings {
	if (typeof window === 'undefined') return DEFAULT_SETTINGS
	try {
		const raw = window.localStorage.getItem(UI_SETTINGS_STORAGE_KEY)
		if (!raw) return DEFAULT_SETTINGS
		const parsed = JSON.parse(raw) as Partial<UiSettings>
		return {
			textSize: isTextSize(parsed.textSize)
				? parsed.textSize
				: DEFAULT_SETTINGS.textSize,
			readability: parsed.readability === true,
		}
	} catch {
		return DEFAULT_SETTINGS
	}
}

interface UiSettingsContextValue {
	settings: UiSettings
	setTextSize: (size: TextSize) => void
	setReadability: (enabled: boolean) => void
	reset: () => void
}

const UiSettingsContext = createContext<UiSettingsContextValue | null>(null)

export function useUiSettings() {
	const context = useContext(UiSettingsContext)
	if (!context)
		throw new Error(
			'useUiSettings must be used inside <UiSettingsProvider>'
		)
	return context
}

export function UiSettingsProvider({ children }: { children: ReactNode }) {
	const [settings, setSettings] = useState<UiSettings>(DEFAULT_SETTINGS)
	const [hydrated, setHydrated] = useState(false)

	useEffect(() => {
		setSettings(readStoredSettings())
		setHydrated(true)
	}, [])

	useEffect(() => {
		applyUiSettings(settings)
		if (!hydrated) return
		try {
			window.localStorage.setItem(
				UI_SETTINGS_STORAGE_KEY,
				JSON.stringify(settings)
			)
		} catch {
			// Storage can be unavailable
		}
	}, [settings, hydrated])

	const setTextSize = useCallback((textSize: TextSize) => {
		setSettings((current) => ({ ...current, textSize }))
	}, [])

	const setReadability = useCallback((readability: boolean) => {
		setSettings((current) => ({ ...current, readability }))
	}, [])

	const reset = useCallback(() => setSettings(DEFAULT_SETTINGS), [])

	return (
		<UiSettingsContext.Provider
			value={{ settings, setTextSize, setReadability, reset }}
		>
			{children}
		</UiSettingsContext.Provider>
	)
}
