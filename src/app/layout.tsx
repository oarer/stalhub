import { Suspense } from 'react'

import '@/shared/styles/index.css'
import { headers } from 'next/headers'
import Script from 'next/script'
import { getLocale, getMessages } from 'next-intl/server'
import { ThemeProvider } from 'next-themes'
import { montserrat, unbounded } from '@/app/fonts'
import { CookieConsent } from '@/components/cookies/CookieConsent'
import {
	JsonLd,
	organizationJsonLd,
	websiteJsonLd,
} from '@/components/seo/JsonLd'
import { getMetadataByPath, SITE_META } from '@/constants/meta'
import LocaleProvider from '@/providers/LocaleProvider'
import MiniAppProvider from '@/providers/MiniAppProvider'
import Providers from '@/providers/providers'
import { GridBackgroundWithBeams } from '@/shared/Background'
import Footer from '@/shared/layouts/footer/Footer'
import Hound from '@/shared/layouts/Hound'
import MiniAppChrome from '@/shared/layouts/miniapp/MiniAppChrome'
import ThemeApplier from '@/shared/layouts/nav/components/theme/ThemeApplier'
import Nav from '@/shared/layouts/nav/Nav'
import WinterMotion from '@/shared/layouts/WinterMotion'
import WinterSnowfall from '@/shared/layouts/WinterSnowfall'
import PageTransitionEffect from '@/shared/transitionEffects/PageTransitionEffect'
import SiteEntrance from '@/shared/transitionEffects/SiteEntrance'

export const generateMetadata = async () => {
	const headersList = await headers()
	const path = headersList.get('X-Path')?.split('?')[0]
	const locale = headersList.get('X-Locale') ?? undefined

	return getMetadataByPath(path, locale)
}

export default async function RootLayout({ children }: LayoutProps<'/'>) {
	const locale = await getLocale()
	const messages = await getMessages()
	const siteUrl = SITE_META.SITE_URL
	const headersList = await headers()
	const pathname = headersList.get('X-Path')?.split('?')[0] ?? ''
	const isCeremony = pathname.startsWith('/admin/ceremony')

	return (
		<html
			className={`${unbounded.className} ${montserrat.variable} dark`}
			data-scroll-behavior="smooth"
			lang={locale}
			suppressHydrationWarning
		>
			<body
				className={`bg-background text-foreground transition-colors duration-500 ease-in-out`}
			>
				<JsonLd data={websiteJsonLd(siteUrl)} />
				<JsonLd data={organizationJsonLd(siteUrl)} />
				{!isCeremony && (
					<GridBackgroundWithBeams
						cellSize={20}
						cols={100}
						glowIntensity={1.5}
						lineWidth={2}
						maxBeams={4}
						rows={100}
					/>
				)}
				<Script
					data-website-id="47f7941c-8d8d-4976-8cf0-690dfe79f522"
					defer
					src="https://umami.stalhub.dev/script.js"
				/>
				<Suspense
					fallback={
						<div className="flex min-h-dvh items-center justify-center">
							<div className="border-primary/20 border-t-primary size-8 animate-spin rounded-full border-2" />
						</div>
					}
				>
					<ThemeProvider
						attribute="class"
						disableTransitionOnChange
						enableSystem
					>
						<ThemeApplier />
						<LocaleProvider locale={locale} messages={messages}>
							<Providers>
								<MiniAppProvider>
									{isCeremony ? (
										children
									) : (
										<SiteEntrance>
											<MiniAppChrome
												footer={<Footer />}
												nav={<Nav />}
											>
												<PageTransitionEffect
													rootSegments={['/me']}
												>
													{children}
												</PageTransitionEffect>
											</MiniAppChrome>
										</SiteEntrance>
									)}
									{!isCeremony && (
										<>
											<WinterMotion />
											<WinterSnowfall />
										</>
									)}
								</MiniAppProvider>
							</Providers>
							{!isCeremony && <Hound />}
							{!isCeremony && <CookieConsent />}
						</LocaleProvider>
					</ThemeProvider>
				</Suspense>
			</body>
		</html>
	)
}
