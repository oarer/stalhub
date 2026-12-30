import type { Metadata } from 'next'
import { Suspense } from 'react'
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
					<div className="smooth border-border/70 bg-card h-48 animate-pulse rounded-3xl border" />
					<div className="smooth border-border/70 bg-card h-64 animate-pulse rounded-3xl border" />
				</section>
			}
		>
			<MeLayout>{children}</MeLayout>
		</Suspense>
	)
}
