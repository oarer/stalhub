'use client'

import {
	AnimatePresence,
	cubicBezier,
	motion,
	useReducedMotion,
} from 'motion/react'
import { LayoutRouterContext } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import { usePathname } from 'next/navigation'
import { type ReactNode, useContext, useRef } from 'react'

function FrozenRouter({ children }: { children: ReactNode }) {
	const context = useContext(LayoutRouterContext)
	const frozen = useRef(context).current

	return (
		<LayoutRouterContext.Provider value={frozen}>
			{children}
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
}: {
	children: ReactNode
}) {
	const pathname = usePathname()
	const shouldReduceMotion = useReducedMotion()

	if (shouldReduceMotion) {
		return <>{children}</>
	}

	return (
		<AnimatePresence initial={false} mode="wait">
			<motion.div
				animate="enter"
				exit="exit"
				initial="hidden"
				key={pathname}
				style={{ width: '100%' }}
				transition={transition}
				variants={variants}
			>
				<FrozenRouter>{children}</FrozenRouter>
			</motion.div>
		</AnimatePresence>
	)
}
