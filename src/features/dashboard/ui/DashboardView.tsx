'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { mtsExtended } from '@/app/fonts'
import { Button } from '@/components/ui'
import { Skeleton } from '@/components/ui'
import { useDashboardStore } from '../model/dashboard.store'
import { DashboardCanvas } from './components/DashboardCanvas'
import { WidgetPickerModal } from './components/WidgetPickerModal'

export function DashboardView() {
	const t = useTranslations()
	const hasHydrated = useDashboardStore((s) => s.hasHydrated)
	const resetLayout = useDashboardStore((s) => s.resetLayout)
	const hasWidgets = useDashboardStore((s) => s.items.length > 0)

	const [pickerOpen, setPickerOpen] = useState(false)

	const handleReset = () => {
		if (window.confirm(t('dashboard.resetConfirm'))) {
			resetLayout()
		}
	}

	return (
		<div className="flex h-dvh w-full min-w-0 flex-col">
			<div className="flex w-full flex-col items-center gap-4 text-center">
				<h1
					className={`${mtsExtended.className} text-2xl tracking-tight md:text-3xl xl:text-4xl`}
				>
					{t('dashboard.title')}
				</h1>
				<p className="text-foreground text-[16px]">
					{t('dashboard.subtitle')}
				</p>

				<div className="flex flex-wrap items-center justify-center gap-2">
					<Button
						className="flex items-center gap-2"
						onClick={() => setPickerOpen(true)}
						size="sm"
						variant="primary"
					>
						<Icon className="size-4" icon="lucide:plus" />
						{t('dashboard.addWidget')}
					</Button>

					{hasWidgets && (
						<Button
							className="flex items-center gap-2"
							onClick={handleReset}
							size="sm"
							variant="ghost"
						>
							<Icon className="size-4" icon="lucide:rotate-ccw" />
							{t('dashboard.reset')}
						</Button>
					)}
				</div>
			</div>

			<div className="flex min-h-0 flex-1 flex-col px-4 pb-6">
				{!hasHydrated ? (
					<div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
						<Skeleton className="h-64 w-full" />
						<Skeleton className="hidden h-64 w-full md:block" />
						<Skeleton className="hidden h-64 w-full lg:block" />
					</div>
				) : hasWidgets ? (
					<DashboardCanvas />
				) : (
					<div className="border-primary flex flex-1 flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed px-6 py-20 text-center">
						<Icon
							className="text-foreground size-12"
							icon="lucide:layout-grid"
						/>
						<div className="flex flex-col gap-1">
							<p className="text-lg">
								{t('dashboard.emptyTitle')}
							</p>
							<p className="text-foreground text-sm">
								{t('dashboard.emptySubtitle')}
							</p>
						</div>
						<Button
							className="flex items-center gap-2"
							onClick={() => setPickerOpen(true)}
							size="md"
							variant="primary"
						>
							<Icon className="size-4" icon="lucide:plus" />
							{t('dashboard.addFirstWidget')}
						</Button>
					</div>
				)}
			</div>

			<WidgetPickerModal onOpenChange={setPickerOpen} open={pickerOpen} />
		</div>
	)
}
