import { create } from 'zustand'


interface WinterState {
	paused: boolean
	autoPaused: boolean
	setPaused: (paused: boolean) => void
	autoPause: () => void
}

export const useWinterStore = create<WinterState>()((set) => ({
	paused: false,
	autoPaused: false,
	setPaused: (paused) => set({ paused, autoPaused: false }),
	autoPause: () => set({ paused: true, autoPaused: true }),
}))

export const useWinterEnabled = () =>
	useWinterStore((s) => !s.paused || s.autoPaused)
