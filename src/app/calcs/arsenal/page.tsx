'use client'

import { Suspense } from 'react'
import { ArsenalView } from '@/features/calcs'
import LoadingArsenal from './loading'

export default function ArsenalPage() {
	return (
		<Suspense fallback={<LoadingArsenal />}>
			<ArsenalView />
		</Suspense>
	)
}
