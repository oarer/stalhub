'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Button } from '@/components/app-ui/button'
import { Modal } from '@/components/ui'
import { SettingsPanel, SettingsPanelRow } from './SettingsPanel'

interface FreezeSectionProps {
	isPending: boolean
	onFreeze: () => void
}

export function FreezeSection({ isPending, onFreeze }: FreezeSectionProps) {
	const [isFreezeClanOpen, setIsFreezeClanOpen] = useState(false)

	const t = useTranslations()
	return (
		<SettingsPanel
			danger
			icon="lucide:snowflake"
			title={t('clan.settings.freezeTitle')}
		>
			<SettingsPanelRow
				danger
				description={t('clan.settings.freezeDesc')}
				title={t('clan.settings.freezeLabel')}
			>
				<Button
					onClick={() => setIsFreezeClanOpen(true)}
					variant="danger"
				>
					{t('clan.settings.freezeButton')}
				</Button>
			</SettingsPanelRow>
			<Modal.Root
				onOpenChange={(open) => {
					setIsFreezeClanOpen(open)
				}}
				open={isFreezeClanOpen}
			>
				<Modal.Content
					background="bg-linear-to-t from-red-400/20 to-neutral-white/20"
					className="max-w-120"
				>
					<Modal.Header>
						<Modal.Title>
							{t('clan.settings.freezeConfirmTitle')}
						</Modal.Title>
					</Modal.Header>
					<Modal.Body>
						{t('clan.settings.freezeConfirmBody')}
					</Modal.Body>
					<Modal.Footer>
						<Modal.Close>{t('clan.common.cancel')}</Modal.Close>
						<Modal.Action
							className="gap-2"
							closeOnClick
							disabled={isPending}
							onClick={onFreeze}
							variant={'danger'}
						>
							{isPending ? (
								<Icon
									className="animate-spin text-base"
									icon="lucide:loader-circle"
								/>
							) : (
								<Icon
									className="text-base"
									icon="lucide:snowflake"
								/>
							)}
							{t('clan.settings.freezeConfirm')}
						</Modal.Action>
					</Modal.Footer>
				</Modal.Content>
			</Modal.Root>
		</SettingsPanel>
	)
}
