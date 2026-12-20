'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Button } from '@/components/app-ui/button'
import Input from '@/components/app-ui/input'
import { Modal } from '@/components/ui'

export function DeleteAccountModal({
	open,
	onOpenChange,
	username,
	onDelete,
}: {
	open: boolean
	onOpenChange: (open: boolean) => void
	username: string
	onDelete: () => void
}) {
	const t = useTranslations()
	const [confirmNickname, setConfirmNickname] = useState('')

	return (
		<Modal.Root
			onOpenChange={(next) => {
				onOpenChange(next)
				if (!next) setConfirmNickname('')
			}}
			open={open}
		>
			<Modal.Content
				background="bg-linear-to-t from-red-400/20 to-neutral-white/20"
				className="max-w-120"
				fullScreen={false}
			>
				<Modal.Header>
					<Modal.Title className="font-semibold">
						{t('me.settings.deleteConfirmTitle')}
					</Modal.Title>
					<Modal.Description className="font-semibold">
						{t.rich('me.settings.deleteConfirmDesc', {
							username,
							bold: (chunks) => (
								<span className="text-destructive font-semibold">
									{chunks}
								</span>
							),
						})}
					</Modal.Description>
				</Modal.Header>
				<Modal.Body>
					<Input
						className="border-destructive/20 bg-card focus:border-destructive/50 w-full rounded-lg border px-3 py-2 text-sm outline-none"
						onChange={(e) => setConfirmNickname(e.target.value)}
						placeholder={t('me.settings.deletePlaceholder')}
						value={confirmNickname}
					/>
				</Modal.Body>
				<Modal.Footer>
					<Modal.Close>{t('me.settings.cancel')}</Modal.Close>
					<Button
						disabled={confirmNickname !== username}
						onClick={onDelete}
						variant="danger"
					>
						{t('me.settings.deleteConfirm')}
					</Button>
				</Modal.Footer>
			</Modal.Content>
		</Modal.Root>
	)
}
