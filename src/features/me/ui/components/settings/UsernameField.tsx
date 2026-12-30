'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/app-ui/button'
import Input from '@/components/app-ui/input'
import { numbersTxt } from '@/lib/time'
import { SettingRow } from './SettingRow'

export function UsernameField({
	value,
	onChange,
	disabled,
	isPending,
	canSave,
	onSave,
	cooldownLeft,
	invalid,
}: {
	value: string
	onChange: (value: string) => void
	disabled: boolean
	isPending: boolean
	canSave: boolean
	onSave: () => void
	cooldownLeft: number
	invalid: boolean
}) {
	const t = useTranslations()

	const description =
		cooldownLeft > 0
			? `${t('me.settings.usernameCooldown')} ${numbersTxt(cooldownLeft, [
					t('time.day.one'),
					t('time.day.few'),
					t('time.day.many'),
				])}`
			: undefined

	return (
		<SettingRow
			description={description}
			icon="lucide:at-sign"
			title={t('me.settings.username')}
		>
			<div className="flex w-full flex-col gap-1.5 sm:w-80">
				<div className="flex items-center gap-2">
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
				{invalid && (
					<p className="text-destructive font-mono text-[0.625rem]">
						{t('me.settings.usernameInvalid')}
					</p>
				)}
			</div>
		</SettingRow>
	)
}
