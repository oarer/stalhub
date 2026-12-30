'use client'

import { useSuspenseQuery } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { Component, Suspense } from 'react'
import { Card } from '@/components/app-ui/card'
import { PageHeader } from '@/components/app-ui/page-header'
import { articleQueries } from '@/entities/article'
import { buildApiQueries } from '@/entities/build-api'
import { exboQueries } from '@/entities/exbo'
import { userQueries } from '@/entities/user'
import { ArticleCard } from '@/features/articles'
import { Regions } from '@/types/api.type'
import { ProfileMedia as ProfileMusic } from '@/widgets/profile-media'
import { BuildCard } from './components/BuildCard'
import { CharacterCard } from './components/CharacterCard'
import { HomeSection } from './components/HomeSection'
import { useItemsData } from './hooks/useItemsData'

export default function MeHomeView() {
	const t = useTranslations()
	const { data: user } = useSuspenseQuery(userQueries.getMe())
	const { data: builds } = useSuspenseQuery(
		buildApiQueries.mine({ take: 10 })
	)
	const { data: articles } = useSuspenseQuery(
		articleQueries.mine({ take: 10 })
	)
	const { artifacts, armorItems, containers } = useItemsData()

	const hasExbo = Boolean(user.providers?.exbo)

	const publishedArticles =
		articles?.data.filter((a) => a.status === 'APPROVED') ?? []
	const reviewArticles =
		articles?.data.filter((a) => a.status === 'REVIEW') ?? []

	return (
		<div className="flex min-w-0 flex-col gap-7">
			<PageHeader
				crumbs={[{ label: t('me.nav.home') }]}
				title={t('me.nav.home')}
			/>
			{user.customization?.music_url && (
				<Card.Root className="p-5 sm:p-7">
					<ProfileMusic
						music={{
							artist: user.customization.music_artist,
							cover: user.customization.music_cover,
							title: user.customization.music_title,
							url: user.customization.music_url,
						}}
					/>
				</Card.Root>
			)}
			{hasExbo && (
				<ExboSectionErrorBoundary>
					<Suspense fallback={<CharactersSkeleton />}>
						<ExboSection
							region={user.providers.exbo?.region ?? Regions.RU}
						/>
					</Suspense>
				</ExboSectionErrorBoundary>
			)}

			<HomeSection
				actionHref="/me/builds"
				actionLabel={t('me.home.allBuilds')}
				title={t('me.home.builds')}
			>
				{builds?.data.length === 0 ? (
					<p className="text-foreground text-sm">
						{t('me.home.noBuilds')}
					</p>
				) : (
					<div className="grid grid-cols-1 gap-3 md:grid-cols-2">
						{builds?.data.map((build) => (
							<BuildCard
								armorItems={armorItems}
								artifacts={artifacts}
								build={build}
								containers={containers}
								key={build.id}
							/>
						))}
					</div>
				)}
			</HomeSection>

			{publishedArticles.length > 0 && (
				<HomeSection
					actionHref="/me/articles"
					actionLabel={t('me.home.allArticles')}
					title={t('me.home.publishedArticles')}
				>
					<div className="grid grid-cols-1 gap-3">
						{publishedArticles.map((article) => (
							<ArticleCard article={article} key={article.id} />
						))}
					</div>
				</HomeSection>
			)}

			{reviewArticles.length > 0 && (
				<HomeSection
					actionHref="/me/articles"
					actionLabel={t('me.home.allArticles')}
					title={t('me.home.underReview')}
				>
					<div className="grid grid-cols-1 gap-3">
						{reviewArticles.map((article) => (
							<ArticleCard article={article} key={article.id} />
						))}
					</div>
				</HomeSection>
			)}
		</div>
	)
}

function CharactersSkeleton() {
	const t = useTranslations()
	return (
		<HomeSection title={t('me.home.characters')}>
			<div className="flex flex-col gap-3">
				{Array.from({ length: 2 }).map((_, i) => (
					<div
						className="flex animate-pulse items-center gap-3 rounded-2xl border border-white/6 bg-white/2 p-4"
						key={i}
					>
						<div className="bg-accent size-9 rounded-xl" />
						<div className="flex flex-col gap-1.5">
							<div className="bg-accent h-3 w-32 rounded" />
							<div className="bg-accent h-2.5 w-20 rounded" />
						</div>
					</div>
				))}
			</div>
		</HomeSection>
	)
}

class ExboSectionErrorBoundary extends Component<{
	children: React.ReactNode
}> {
	state = { hasError: false }

	static getDerivedStateFromError() {
		return { hasError: true }
	}

	render() {
		if (this.state.hasError) return null
		return this.props.children
	}
}

function ExboSection({ region }: { region: Regions }) {
	const t = useTranslations()
	const { data: characters } = useSuspenseQuery(
		exboQueries.getCharacters(region)
	)

	if (!characters || characters.length === 0) return null

	return (
		<HomeSection title={t('me.home.characters')}>
			<div className="flex flex-col gap-3">
				{characters.map((character) => (
					<CharacterCard
						character={character}
						key={character.uuid}
						region={region}
					/>
				))}
			</div>
		</HomeSection>
	)
}
