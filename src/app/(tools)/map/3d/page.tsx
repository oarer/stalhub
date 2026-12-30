import { Suspense } from 'react'
import { Map3DView } from '@/features/map3d'

export default function Map3DPage() {
	return (
		<Suspense
			fallback={
				<div className="flex min-h-[50vh] items-center justify-center">
					Открываем карту…
				</div>
			}
		>
			<Map3DView />
		</Suspense>
	)
}
