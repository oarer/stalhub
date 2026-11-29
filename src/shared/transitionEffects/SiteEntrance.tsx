'use client'

import { cubicBezier, motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'

const transition = {
	duration: 0.5,
	ease: cubicBezier(0.22, 1, 0.36, 1),
}

export default function SiteEntrance({ children }: { children: ReactNode }) {
	const shouldReduceMotion = useReducedMotion()

	if (shouldReduceMotion) {
		return <>{children}</>
	}

	return (
		<motion.div
			animate={{ opacity: 1 }}
			initial={{ opacity: 0 }}
			style={{ width: '100%' }}
			transition={transition}
		>
			{children}
		</motion.div>
	)
}
