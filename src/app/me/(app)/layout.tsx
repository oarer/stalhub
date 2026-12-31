import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Card } from '@/components/ui'
import { MeLayout } from '@/features/me'

export const metadata: Metadata = {
	robots: { index: false, follow: false },
}

export default function RootLayout({
	children,
}: {
	children: React.ReactNode
}) {
	return (
		<Suspense
			fallback={
				<section className="mx-auto flex w-full max-w-6xl flex-col gap-7 px-2 pb-4 sm:px-4 lg:px-0">
					<Card.Root className="h-48 animate-pulse" />
					<Card.Root className="h-64 animate-pulse" />
				</section>
			}
		>
			<MeLayout>{children}</MeLayout>
		</Suspense>
	)
}
