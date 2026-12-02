'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { Switch } from '@/components/ui/Switch'
import { useWinterStore } from '@/stores/useWinter.store'

export default function WinterToggle({ className }: { className?: string }) {
	const t = useTranslations('nav')
	const paused = useWinterStore((s) => s.paused)
	const setPaused = useWinterStore((s) => s.setPaused)

	return (
		<div className={className}>
			<div className="hover:bg-muted/50 flex items-center gap-3 rounded-xl px-3 py-2">
				<Icon
					aria-hidden="true"
					className="text-lamp shrink-0 text-xl"
					icon="lucide:snowflake"
				/>
				<p className="min-w-0 flex-1 text-sm font-semibold">
					{t('winter.effects')}
				</p>
				<Switch
					aria-label={t('winter.effects')}
					checked={!paused}
					onCheckedChange={(enabled) => setPaused(!enabled)}
				/>
			</div>
		</div>
	)
}
