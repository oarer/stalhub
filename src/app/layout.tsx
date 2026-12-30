import type { ReactNode } from 'react'
import '@/shared/styles/index.css'
import { headers } from 'next/headers'
import { getLocale } from 'next-intl/server'
import { ThemeProvider } from 'next-themes'
import { montserrat, unbounded } from '@/app/fonts'
import { CookieConsent } from '@/components/cookies/CookieConsent'
import {
	JsonLd,
	organizationJsonLd,
	websiteJsonLd,
} from '@/components/seo/JsonLd'
import { UiSettingsProvider } from '@/components/ui-settings'
import UmamiAnalytics from '@/components/umami-analytics'
import { getMetadataByPath, SITE_META } from '@/constants/meta'
import { loadNamespaces, namespaceNames } from '@/i18n/messages'
import { globalNamespaces } from '@/i18n/routes.generated'
import { resolveLocale } from '@/i18n/settings'
import LocaleProvider from '@/providers/LocaleProvider'
import MiniAppProvider from '@/providers/MiniAppProvider'
import Providers from '@/providers/providers'
import { GridBackgroundWithBeams } from '@/shared/Background'
import AppShell from '@/shared/layouts/AppShell'
import Hound from '@/shared/layouts/Hound'
import WinterMotion from '@/shared/layouts/WinterMotion'
import WinterSnowfall from '@/shared/layouts/WinterSnowfall'
import PageTransitionEffect from '@/shared/transitionEffects/PageTransitionEffect'
import SiteEntrance from '@/shared/transitionEffects/SiteEntrance'
import Footer from '@/widgets/footer/Footer'
import ThemeApplier from '@/widgets/nav/components/theme/ThemeApplier'

const UI_SETTINGS_BOOTSTRAP = `try{var s=JSON.parse(localStorage.getItem("stalhub-ui-settings")||"{}");var d=document.documentElement;if(s.textSize)d.setAttribute("data-ui-text-size",s.textSize);if(s.readability)d.setAttribute("data-ui-readability","high");}catch(e){}`

export const generateMetadata = async () => {
	const headersList = await headers()
	const path = headersList.get('X-Path')?.split('?')[0]
	const locale = headersList.get('X-Locale') ?? undefined

	return getMetadataByPath(path, locale)
}

function UISettingsBootstrap() {
	return (
		<script dangerouslySetInnerHTML={{ __html: UI_SETTINGS_BOOTSTRAP }} />
	)
}

function SiteBackground() {
	return (
		<GridBackgroundWithBeams
			cellSize={20}
			cols={100}
			glowIntensity={1.5}
			lineWidth={2}
			maxBeams={4}
			rows={100}
		/>
	)
}

function SiteChrome({ children }: { children: ReactNode }) {
	return (
		<SiteEntrance>
			<AppShell footer={<Footer />}>
				<PageTransitionEffect rootSegments={['/me']}>
					{children}
				</PageTransitionEffect>
			</AppShell>
		</SiteEntrance>
	)
}

function SiteEffects() {
	return (
		<>
			<WinterMotion />
			<WinterSnowfall />
		</>
	)
}

function SiteOverlays() {
	return (
		<>
			<Hound />
			<CookieConsent />
		</>
	)
}

export default async function RootLayout({ children }: LayoutProps<'/'>) {
	const locale = resolveLocale(await getLocale())
	const messages = await loadNamespaces(
		locale,
		globalNamespaces === 'all' ? namespaceNames : globalNamespaces
	)
	const siteUrl = SITE_META.SITE_URL
	const headersList = await headers()
	const pathname = headersList.get('X-Path')?.split('?')[0] ?? ''
	const isCeremony = pathname.startsWith('/admin/ceremony')
	const showSiteChrome = !isCeremony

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
				<UISettingsBootstrap />
				{showSiteChrome && <SiteBackground />}
				<UmamiAnalytics />
				<ThemeProvider
					attribute="class"
					disableTransitionOnChange
					enableSystem
				>
					<ThemeApplier />
					<UiSettingsProvider>
						<LocaleProvider locale={locale} messages={messages}>
							<Providers>
								<MiniAppProvider>
									{isCeremony ? (
										children
									) : (
										<SiteChrome>{children}</SiteChrome>
									)}
									{showSiteChrome && <SiteEffects />}
								</MiniAppProvider>
							</Providers>
							{showSiteChrome && <SiteOverlays />}
						</LocaleProvider>
					</UiSettingsProvider>
				</ThemeProvider>
			</body>
		</html>
	)
}
