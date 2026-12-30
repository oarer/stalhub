'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/app-ui/button'
import Input from '@/components/app-ui/input'
import { numbersTxt } from '@/lib/time'
import { SettingRow } from './SettingRow'

export function NameField({
	value,
	onChange,
	disabled,
	isPending,
	canSave,
	onSave,
	cooldownLeft,
}: {
	value: string
	onChange: (value: string) => void
	disabled: boolean
	isPending: boolean
	canSave: boolean
	onSave: () => void
	cooldownLeft: number
}) {
	const t = useTranslations()

	const description =
		cooldownLeft > 0
			? `${t('me.settings.nameCooldown')} ${numbersTxt(cooldownLeft, [
					t('time.day.one'),
					t('time.day.few'),
					t('time.day.many'),
				])}`
			: undefined

	return (
		<SettingRow
			description={description}
			icon="lucide:user-round"
			title={t('me.settings.name')}
		>
			<div className="flex w-full items-center gap-2 sm:w-80">
				<Input
					className="flex-1"
					disabled={disabled}
					onChange={(e) => onChange(e.target.value)}
					value={value}
				/>
				<Button
					disabled={canSave}
					loading={isPending}
					onClick={onSave}
					size="sm"
					variant="secondary"
				>
					<Icon className="text-base" icon="lucide:check" />
				</Button>
			</div>
		</SettingRow>
	)
}
