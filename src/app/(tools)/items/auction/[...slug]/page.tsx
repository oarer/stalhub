import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { breadcrumbJsonLd, JsonLd } from '@/components/seo/JsonLd'
import { SITE_META } from '@/constants/meta'
import { generateItemMetadata } from '@/lib/generateItemMetadata'
import { getLocaleServer } from '@/lib/getLocaleServer'
import { dynamicAlternates, dynamicTwitter } from '@/lib/seo'
import { getQueryClient } from '@/providers/QueryProvider'
import { auctionQueries } from '@/queries/auction/auction.queries'
import { itemQueries } from '@/queries/item/item.queries'
import type { Item } from '@/types/item.type'
import AuctionView from '@/views/auction'

type PageProps = {
	params: Promise<{ slug: string[] }>
}

export async function generateMetadata({
	params,
}: PageProps): Promise<Metadata> {
	const [{ slug }, locale] = await Promise.all([params, getLocaleServer()])

	const itemData = await generateItemMetadata(slug, locale)
	if (!itemData) {
		return {
			title: 'Предмет не найден · StalHub',
			robots: { index: false, follow: true },
		}
	}

	const itemPath = `/items/auction/${slug.join('/')}`
	const title = `Аукцион: ${itemData.name} · StalHub`

	return {
		title,
		description: itemData.description,
		alternates: dynamicAlternates(itemPath),
		openGraph: {
			title,
			description: itemData.description,
			url: itemPath,
			images: [`https://cdn.stalhub.dev/db${itemData.icon}`],
		},
		twitter: dynamicTwitter({
			title,
			description: itemData.description,
			images: [`https://cdn.stalhub.dev/db${itemData.icon}`],
		}),
	}
}

export default async function AuctionPage({ params }: PageProps) {
	const { slug } = await params

	const path = Array.isArray(slug) ? slug : []
	const id = slug[slug.length - 1]
	const githubUrl = `${path.join('/')}.json`

	const queryClient = getQueryClient()

	await Promise.allSettled([
		queryClient.fetchQuery(itemQueries.byGithubUrl(githubUrl)),
	])

	const item = queryClient.getQueryData<Item>(
		itemQueries.byGithubUrl(githubUrl).queryKey
	)

	if (!item) {
		notFound()
	}

	const uno = path[0] === 'uno' || item.uno === true

	await Promise.allSettled([
		queryClient.fetchInfiniteQuery(
			auctionQueries.lotsInfinite({ id, uno })
		),
		queryClient.fetchInfiniteQuery(
			auctionQueries.historyInfinite({ id, uno })
		),
	])

	return (
		<HydrationBoundary state={dehydrate(queryClient)}>
			<JsonLd
				data={breadcrumbJsonLd(SITE_META.SITE_URL, [
					...path.map((segment, index) => ({
						name: segment,
						path: `/items/${path.slice(0, index + 1).join('/')}`,
					})),
					{
						name: 'Аукцион',
						path: `/items/auction/${path.join('/')}`,
					},
				])}
			/>
			<AuctionView githubUrl={githubUrl} id={id} path={path} uno={uno} />
		</HydrationBoundary>
	)
}
