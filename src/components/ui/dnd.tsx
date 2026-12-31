// biome-ignore-all lint/correctness/noComponentHookFactories: generic drag-and-drop factory
'use client'

import {
	createContext,
	type DragEvent,
	type ReactNode,
	useContext,
	useState,
} from 'react'

const DATA_KEY = 'text/plain'

export function createDnd<T>() {
	const DndContext = createContext<{
		dragged: T | null
		startDrag: (item: T) => void
		endDrag: () => void
	} | null>(null)

	function DndProvider({ children }: { children: ReactNode }) {
		const [dragged, setDragged] = useState<T | null>(null)

		return (
			<DndContext.Provider
				value={{
					dragged,
					startDrag: setDragged,
					endDrag: () => setDragged(null),
				}}
			>
				{children}
			</DndContext.Provider>
		)
	}

	function useDnd() {
		const context = useContext(DndContext)
		if (!context)
			throw new Error('useDnd must be used within a DndProvider')
		return context
	}

	function useDraggable(
		item: T | null,
		options: { disabled?: boolean } = {}
	) {
		const { dragged, startDrag, endDrag } = useDnd()
		const disabled = options.disabled ?? item == null
		const isDragging =
			dragged != null &&
			item != null &&
			JSON.stringify(dragged) === JSON.stringify(item)

		return {
			isDragging,
			draggableProps: {
				draggable: !disabled,
				onDragStart: (event: DragEvent<HTMLElement>) => {
					if (disabled || item == null) return
					event.dataTransfer.setData(DATA_KEY, JSON.stringify(item))
					event.dataTransfer.effectAllowed = 'move'
					startDrag(item)
				},
				onDragEnd: () => endDrag(),
			},
		}
	}

	function useDroppable(options: {
		onDrop: (item: T) => void
		accepts?: (item: T) => boolean
		disabled?: boolean
	}) {
		const { dragged, endDrag } = useDnd()
		const [isOver, setIsOver] = useState(false)

		const handleDragOver = (event: DragEvent<HTMLElement>) => {
			if (options.disabled || dragged == null) return
			if (options.accepts && !options.accepts(dragged)) return
			event.preventDefault()
			event.dataTransfer.dropEffect = 'move'
			setIsOver(true)
		}

		const handleDrop = (event: DragEvent<HTMLElement>) => {
			if (options.disabled) return
			event.preventDefault()
			setIsOver(false)
			let item = dragged
			if (item == null) {
				const raw = event.dataTransfer.getData(DATA_KEY)
				if (!raw) return
				try {
					item = JSON.parse(raw) as T
				} catch {
					return
				}
			}
			if (item == null) return
			if (options.accepts && !options.accepts(item)) return
			endDrag()
			options.onDrop(item)
		}

		return {
			isOver,
			droppableProps: {
				onDragOver: handleDragOver,
				onDragLeave: () => setIsOver(false),
				onDrop: handleDrop,
			},
		}
	}

	return { DndProvider, useDnd, useDraggable, useDroppable }
}
