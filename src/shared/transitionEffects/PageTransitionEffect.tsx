'use client'

import {
	AnimatePresence,
	cubicBezier,
	motion,
	useIsPresent,
	useReducedMotion,
} from 'motion/react'
import { LayoutRouterContext } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import {
	NavigationPromisesContext,
	PathParamsContext,
	PathnameContext,
	SearchParamsContext,
} from 'next/dist/shared/lib/hooks-client-context.shared-runtime'
import { usePathname } from 'next/navigation'
import { type ReactNode, useContext, useRef } from 'react'

function useFrozenValue<T>(value: T, isPresent: boolean) {
	const frozen = useRef(value)

	if (isPresent) {
		frozen.current = value
	}

	return frozen.current
}

function FrozenRouter({ children }: { children: ReactNode }) {
	const isPresent = useIsPresent()
	const layoutRouter = useFrozenValue(
		useContext(LayoutRouterContext),
		isPresent
	)
	const pathParams = useFrozenValue(useContext(PathParamsContext), isPresent)
	const searchParams = useFrozenValue(
		useContext(SearchParamsContext),
		isPresent
	)
	const pathname = useFrozenValue(useContext(PathnameContext), isPresent)
	const navigationPromises = useFrozenValue(
		useContext(NavigationPromisesContext),
		isPresent
	)

	return (
		<LayoutRouterContext.Provider value={layoutRouter}>
			<PathParamsContext.Provider value={pathParams}>
				<SearchParamsContext.Provider value={searchParams}>
					<PathnameContext.Provider value={pathname}>
						<NavigationPromisesContext.Provider
							value={navigationPromises}
						>
							{children}
						</NavigationPromisesContext.Provider>
					</PathnameContext.Provider>
				</SearchParamsContext.Provider>
			</PathParamsContext.Provider>
		</LayoutRouterContext.Provider>
	)
}

const variants = {
	hidden: {
		opacity: 0,
	},
	enter: {
		opacity: 1,
		pointerEvents: 'auto' as const,
	},
	exit: {
		opacity: 0,
		pointerEvents: 'none' as const,
	},
}

const transition = {
	duration: 0.3,
	ease: cubicBezier(0.22, 1, 0.36, 1),
}

export default function PageTransitionEffect({
	children,
	rootSegments = [],
}: {
	children: ReactNode
	rootSegments?: string[]
}) {
	const pathname = usePathname()
	const shouldReduceMotion = useReducedMotion()

	const isRootScoped = rootSegments.some(
		(segment) => pathname === segment || pathname.startsWith(`${segment}/`)
	)
	const transitionKey = isRootScoped
		? `/${pathname.split('/').filter(Boolean)[0] ?? ''}`
		: pathname

	if (shouldReduceMotion) {
		return <>{children}</>
	}

	return (
		<AnimatePresence initial={false} mode="wait">
			<motion.div
				animate="enter"
				exit="exit"
				initial="hidden"
				key={transitionKey}
				style={{ width: '100%' }}
				transition={transition}
				variants={variants}
			>
				<FrozenRouter>{children}</FrozenRouter>
			</motion.div>
		</AnimatePresence>
	)
}
