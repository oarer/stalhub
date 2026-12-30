'use client'

import { useQuery } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { PageHeader } from '@/components/app-ui/page-header'
import { FormSkeleton } from '@/components/ui'
import { commissionQueries as queries } from '@/entities/commission'
import { StudioForm } from './components/StudioForm'
import { Feedback, usePrivateScope } from './components/shared'

export default function StudioView() {
	const t = useTranslations('commissions')
	const tNav = useTranslations()
	const user = usePrivateScope()
	const capabilities = useQuery(queries.capabilities(user))
	const query = useQuery({
		...queries.profile(user),
		enabled: !!user && !!capabilities.data?.author,
	})
	return (
		<div className="flex min-w-0 flex-col gap-7">
			<PageHeader
				crumbs={[
					{ label: tNav('me.nav.home'), href: '/me' },
					{ label: t('studio') },
				]}
				title={t('studio')}
			/>
			<Feedback error={query.error || capabilities.error} />
			{capabilities.data && !capabilities.data.author ? (
				<p className="text-muted-foreground font-mono text-[0.6875rem]">
					{t('accessDenied')}
				</p>
			) : query.isPending ? (
				<FormSkeleton />
			) : (
				<StudioForm
					initial={query.data ?? null}
					key={query.data?.version ?? 0}
				/>
			)}
		</div>
	)
}
