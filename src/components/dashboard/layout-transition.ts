import { flushSync } from 'react-dom'

type ElementRef = { current: HTMLDivElement | null }
type CleanupRef = { current: (() => void) | null }

interface LayoutTransitionRefs {
	rootRef: ElementRef
	sidebarRef: ElementRef
	sidebarContentRef: ElementRef
	mainRef: ElementRef
	cleanupRef: CleanupRef
}

function restoreStyle(el: HTMLElement, value: string | null) {
	if (value === null) el.removeAttribute('style')
	else el.setAttribute('style', value)
}

export function animateSidebarLayoutChange(
	refs: LayoutTransitionRefs,
	apply: () => void,
	{
		crossAxis = false,
		fadeContent = false,
	}: { crossAxis?: boolean; fadeContent?: boolean } = {}
) {
	const rootEl = refs.rootRef.current
	const previousSidebarEl = refs.sidebarRef.current
	const mainEl = refs.mainRef.current
	const reducedMotion =
		typeof window !== 'undefined' &&
		window.matchMedia('(prefers-reduced-motion: reduce)').matches

	if (
		typeof window === 'undefined' ||
		reducedMotion ||
		!rootEl ||
		!previousSidebarEl ||
		!mainEl
	) {
		apply()
		return
	}

	refs.cleanupRef.current?.()
	refs.cleanupRef.current = null

	const oldSidebar = previousSidebarEl.getBoundingClientRect()
	const oldMain = mainEl.getBoundingClientRect()
	const oldRootHeight = rootEl.getBoundingClientRect().height

	flushSync(apply)

	const sidebarEl = refs.sidebarRef.current
	const contentEl = refs.sidebarContentRef.current
	if (!sidebarEl) return

	const newSidebar = sidebarEl.getBoundingClientRect()
	const newMain = mainEl.getBoundingClientRect()
	const newRootHeight = rootEl.getBoundingClientRect().height

	const baseRootStyle = rootEl.getAttribute('style')
	const baseSidebarStyle = sidebarEl.getAttribute('style')
	const baseMainStyle = mainEl.getAttribute('style')
	const baseContentStyle = contentEl?.getAttribute('style') ?? null

	const fixBox = (el: HTMLElement, rect: DOMRect, zIndex: number) => {
		el.style.position = 'fixed'
		el.style.left = `${rect.left}px`
		el.style.top = `${rect.top}px`
		el.style.width = `${rect.width}px`
		el.style.height = `${rect.height}px`
		el.style.margin = '0'
		el.style.zIndex = String(zIndex)
		el.style.pointerEvents = 'none'
	}

	fixBox(sidebarEl, oldSidebar, 50)
	sidebarEl.style.overflow = 'hidden'
	fixBox(mainEl, oldMain, 20)
	rootEl.style.minHeight = `${Math.max(oldRootHeight, newRootHeight)}px`

	const fade = Boolean(contentEl && (crossAxis || fadeContent))
	if (fade && contentEl) contentEl.style.opacity = '0'

	const duration = crossAxis ? 420 : 340
	const easing = 'cubic-bezier(0.22, 1, 0.36, 1)'
	const boxKeyframes = (from: DOMRect, to: DOMRect) => [
		{
			left: `${from.left}px`,
			top: `${from.top}px`,
			width: `${from.width}px`,
			height: `${from.height}px`,
		},
		{
			left: `${to.left}px`,
			top: `${to.top}px`,
			width: `${to.width}px`,
			height: `${to.height}px`,
		},
	]

	const animations = [
		sidebarEl.animate(boxKeyframes(oldSidebar, newSidebar), {
			duration,
			easing,
			fill: 'both',
		}),
		mainEl.animate(boxKeyframes(oldMain, newMain), {
			duration,
			easing,
			fill: 'both',
		}),
	]

	if (fade && contentEl) {
		animations.push(
			contentEl.animate([{ opacity: 0 }, { opacity: 1 }], {
				duration: 260,
				delay: 140,
				easing,
				fill: 'both',
			})
		)
	}

	let done = false
	const restore = () => {
		if (done) return
		done = true
		for (const animation of animations) animation.cancel()
		restoreStyle(rootEl, baseRootStyle)
		restoreStyle(sidebarEl, baseSidebarStyle)
		restoreStyle(mainEl, baseMainStyle)
		if (contentEl) restoreStyle(contentEl, baseContentStyle)
		if (refs.cleanupRef.current === restore) refs.cleanupRef.current = null
	}
	refs.cleanupRef.current = restore

	Promise.all(animations.map((animation) => animation.finished)).then(
		restore,
		restore
	)
}
