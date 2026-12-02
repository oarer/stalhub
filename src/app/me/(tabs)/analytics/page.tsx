import { Suspense } from 'react'
import { Skeleton } from '@/components/ui/Skeleton'
import { PersonalAnalyticsView } from '@/features/personal'

export default function PersonalAnalyticsPage() {
	return (
		<Suspense fallback={<Skeleton className="h-64 w-full" />}>
			<PersonalAnalyticsView />
		</Suspense>
	)
}
