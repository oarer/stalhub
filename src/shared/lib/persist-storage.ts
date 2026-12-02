import {
	createJSONStorage,
	type PersistStorage,
	type StorageValue,
} from 'zustand/middleware'

type DebouncedStorageOptions = {
	delay?: number
}

export function createDebouncedJSONStorage<S = unknown>(
	getStorage: () => Storage,
	{ delay = 300 }: DebouncedStorageOptions = {}
): PersistStorage<S, unknown> | undefined {
	const base = createJSONStorage<S>(getStorage)
	if (!base) return undefined

	const isBrowser =
		typeof window !== 'undefined' &&
		typeof window.addEventListener === 'function' &&
		typeof document !== 'undefined' &&
		typeof document.addEventListener === 'function'

	if (!isBrowser) return base

	const timers = new Map<string, ReturnType<typeof setTimeout>>()
	const pending = new Map<string, StorageValue<S>>()

	const flush = (name: string) => {
		const value = pending.get(name)
		if (value === undefined) return

		const timer = timers.get(name)
		if (timer) {
			clearTimeout(timer)
			timers.delete(name)
		}

		pending.delete(name)
		void base.setItem(name, value)
	}

	const flushAll = () => {
		for (const name of [...pending.keys()]) flush(name)
	}

	window.addEventListener('pagehide', flushAll)
	document.addEventListener('visibilitychange', () => {
		if (document.visibilityState === 'hidden') flushAll()
	})

	return {
		getItem: base.getItem,
		setItem: (name, value) => {
			pending.set(name, value)

			const timer = timers.get(name)
			if (timer) clearTimeout(timer)
			timers.set(
				name,
				setTimeout(() => flush(name), delay)
			)
		},
		removeItem: (name) => {
			const timer = timers.get(name)
			if (timer) {
				clearTimeout(timer)
				timers.delete(name)
			}

			pending.delete(name)
			void base.removeItem(name)
		},
	}
}
