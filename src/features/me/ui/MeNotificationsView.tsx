'use client'

import { Icon } from '@iconify/react'
import { useMutation, useSuspenseQuery } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Button } from '@/components/app-ui/button'
import { Card } from '@/components/app-ui/card'
import { PageHeader } from '@/components/app-ui/page-header'
import { Pagination, toast } from '@/components/ui'
import { userQueries, userService } from '@/entities/user'
import { getQueryClient } from '@/providers/QueryProvider'
import { NotificationItem } from './components/NotificationItem'

const NOTIFICATIONS_PER_PAGE = 20

export default function MeNotificationsView() {
	const queryClient = getQueryClient()
	const t = useTranslations()
	const [page, setPage] = useState(1)

	const { data } = useSuspenseQuery(
		userQueries.getNotifications({
			take: NOTIFICATIONS_PER_PAGE,
			page,
		})
	)

	const markReadMutation = useMutation({
		mutationFn: (id: number) => userService.markRead(id),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ['user', 'notifications'],
			})
			queryClient.invalidateQueries({
				queryKey: ['user', 'notifications', 'unread'],
			})
		},
	})

	const markAllReadMutation = useMutation({
		mutationFn: () => userService.markAllRead(),
		onSuccess: () => {
			toast.success(t('me.notifications.toastAllRead'))
			queryClient.invalidateQueries({
				queryKey: ['user', 'notifications'],
			})
			queryClient.invalidateQueries({
				queryKey: ['user', 'notifications', 'unread'],
			})
		},
	})

	const deleteMutation = useMutation({
		mutationFn: (id: number) => userService.deleteNotification(id),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ['user', 'notifications'],
			})
			queryClient.invalidateQueries({
				queryKey: ['user', 'notifications', 'unread'],
			})
		},
	})

	const notifications = data?.data ?? []
	const totalPages = data
		? Math.ceil(data.total_count / NOTIFICATIONS_PER_PAGE)
		: 1

	const handleNotificationClick = (id: number) => {
		if (!notifications.find((n) => n.id === id)?.read) {
			markReadMutation.mutate(id)
		}
	}

	return (
		<div className="flex min-w-0 flex-col gap-7">
			<PageHeader
				actions={
					notifications.some((n) => !n.read) ? (
						<Button
							className="gap-2"
							loading={markAllReadMutation.isPending}
							onClick={() => markAllReadMutation.mutate()}
							size="sm"
							variant="ghost"
						>
							<Icon
								className="size-4"
								icon="lucide:check-check"
							/>
							{t('me.notifications.markAllRead')}
						</Button>
					) : undefined
				}
				crumbs={[
					{ label: t('me.nav.home'), href: '/me' },
					{ label: t('me.nav.notifications') },
				]}
				title={t('me.notifications.title')}
			/>

			{notifications.length === 0 ? (
				<Card.Root>
					<Card.Content className="flex items-center justify-center py-12">
						<p className="text-muted-foreground font-mono text-[0.6875rem]">
							{t('me.notifications.empty')}
						</p>
					</Card.Content>
				</Card.Root>
			) : (
				<Card.Root className="overflow-hidden">
					{notifications.map((notification) => (
						<NotificationItem
							key={notification.id}
							notification={notification}
							onClick={() =>
								handleNotificationClick(notification.id)
							}
							onDelete={() =>
								deleteMutation.mutate(notification.id)
							}
						/>
					))}
				</Card.Root>
			)}

			<Pagination
				onPageChange={setPage}
				page={page}
				totalPages={totalPages}
			/>
		</div>
	)
}
