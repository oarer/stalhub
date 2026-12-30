'use client'

import { Icon } from '@iconify/react'
import { useMutation, useSuspenseQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { buttonVariants } from '@/components/app-ui/button'
import { Card } from '@/components/app-ui/card'
import { PageHeader } from '@/components/app-ui/page-header'
import { toast } from '@/components/ui'
import { useBuildStore } from '@/entities/build'
import { buildApiQueries, buildApiService } from '@/entities/build-api'
import { getQueryClient } from '@/providers/QueryProvider'
import { BuildCard } from './components/BuildCard'
import { useItemsData } from './hooks/useItemsData'

export default function MeBuildsView() {
	const queryClient = getQueryClient()
	const t = useTranslations()

	const { data: builds } = useSuspenseQuery(
		buildApiQueries.mine({ take: 50 })
	)
	const { artifacts, armorItems, containers } = useItemsData()

	const deleteMutation = useMutation({
		mutationFn: (id: string) => buildApiService.delete(id),
		onSuccess: (_data, id) => {
			const { savedBuilds, updateBuild } = useBuildStore.getState()
			for (const saved of savedBuilds) {
				if (saved.apiBuildId === id) {
					updateBuild(saved.id, { apiBuildId: undefined })
				}
			}
			queryClient.invalidateQueries({ queryKey: ['builds'] })
			toast.success(t('me.builds.toastDeleted'))
		},
		onError: () => {
			toast.error(t('me.builds.toastDeleteError'))
		},
	})

	return (
		<div className="flex min-w-0 flex-col gap-7">
			<PageHeader
				actions={
					<Link
						className={buttonVariants({
							className: 'gap-2',
							size: 'sm',
						})}
						href={'/calcs/builds/lite'}
					>
						<Icon className="size-4" icon="lucide:plus" />
						{t('me.builds.create')}
					</Link>
				}
				crumbs={[
					{ label: t('me.nav.home'), href: '/me' },
					{ label: t('me.nav.builds') },
				]}
				title={t('me.builds.title')}
			/>

			{builds?.data.length === 0 ? (
				<Card.Root>
					<Card.Content className="flex items-center justify-center py-12">
						<p className="text-muted-foreground font-mono text-[0.6875rem]">
							{t('me.builds.noBuilds')}
						</p>
					</Card.Content>
				</Card.Root>
			) : (
				<Card.Root className="p-5 sm:p-7">
					<div className="grid grid-cols-1 gap-3 md:grid-cols-2">
						{builds?.data.map((build) => (
							<BuildCard
								armorItems={armorItems}
								artifacts={artifacts}
								build={build}
								containers={containers}
								key={build.id}
								onDelete={(id) => deleteMutation.mutate(id)}
							/>
						))}
					</div>
				</Card.Root>
			)}
		</div>
	)
}
