'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { useEffect } from 'react'
import { Alert } from '@/components/app-ui/alert'
import { Button } from '@/components/app-ui/button'
import Input from '@/components/app-ui/input'
import { Modal } from '@/components/ui'
import type { DetectedStage } from '@/constants/stageSchedule'
import { cn } from '@/shared/lib/cn'
import { STAGE_TYPES } from '@/widgets/clan-session'

interface UploadScreenshotModalProps {
	open: boolean
	uploadType: string
	uploadStage: number
	uploadDate: string
	uploadFiles: File | null
	uploading: boolean
	detected: DetectedStage | null
	onOpenChange: (open: boolean) => void
	onTypeChange: (type: string) => void
	onStageChange: (stage: number) => void
	onDateChange: (date: string) => void
	onFilesChange: (file: File | null) => void
	onUpload: () => void
}

export function UploadScreenshotModal({
	open,
	uploadType,
	uploadStage,
	uploadDate,
	uploadFiles,
	uploading,
	detected,
	onOpenChange,
	onTypeChange,
	onStageChange,
	onDateChange,
	onFilesChange,
	onUpload,
}: UploadScreenshotModalProps) {
	const t = useTranslations()
	const stageCount = uploadType === 'BASE_CAPTURE' ? 4 : 3

	useEffect(() => {
		if (!open || uploading) return

		const handlePaste = (e: ClipboardEvent) => {
			const items = e.clipboardData?.items
			if (!items) return

			for (const item of items) {
				if (!item.type.startsWith('image/')) continue

				const blob = item.getAsFile()
				if (!blob) continue

				const ext = item.type.split('/')[1] ?? 'png'
				const file = new File([blob], `pasted-${Date.now()}.${ext}`, {
					type: item.type,
				})

				e.preventDefault()
				onFilesChange(file)
				return
			}
		}

		window.addEventListener('paste', handlePaste)
		return () => window.removeEventListener('paste', handlePaste)
	}, [open, uploading, onFilesChange])

	return (
		<Modal.Root onOpenChange={onOpenChange} open={open}>
			<Modal.Trigger className="gap-2" variant="primary">
				<Icon className="text-lg" icon="lucide:upload" />
				{t('clan.sessions.upload')}
			</Modal.Trigger>
			<Modal.Content fullScreen={false}>
				<Modal.Header>
					<Modal.Title>{t('clan.sessions.uploadTitle')}</Modal.Title>
				</Modal.Header>
				<Modal.Body>
					<div className="flex flex-col gap-4">
						<Alert.Root variant="warning">
							<Alert.Description>
								{t('clan.sessions.fullscreenHint')}
							</Alert.Description>
						</Alert.Root>
						{detected && (
							<div className="border-accent/40 bg-accent/10 flex items-center gap-2 rounded-lg border px-3 py-2 text-sm">
								<Icon
									className="text-base"
									icon="lucide:sparkles"
								/>
								<span className="font-semibold">
									{t.rich('clan.sessions.detected', {
										label: t(`clan.stage.${detected.type}`),
										stage: detected.stage,
										strong: (chunks) => (
											<strong>{chunks}</strong>
										),
									})}
								</span>
							</div>
						)}
						<div className="flex flex-col gap-2">
							<p className="text-sm font-semibold">
								{t('clan.sessions.stageType')}
							</p>
							<div className="grid grid-cols-2 gap-2">
								{STAGE_TYPES.map((stageType, index) => (
									<Button
										className={cn(
											'gap-2 font-semibold',
											index === STAGE_TYPES.length - 1 &&
												'col-span-2',
											uploadType === stageType.value &&
												'bg-primary/60'
										)}
										key={stageType.value}
										onClick={() =>
											onTypeChange(stageType.value)
										}
										variant={'secondary'}
									>
										<Icon icon={stageType.icon} />
										{t(stageType.label)}
									</Button>
								))}
							</div>
						</div>
						<div className="flex flex-col gap-2">
							<p className="text-sm font-semibold">
								{t('clan.sessions.stage')}
							</p>
							<div className="grid grid-cols-4 gap-2">
								{Array.from(
									{ length: stageCount },
									(_, i) => i + 1
								).map((n) => (
									<Button
										className={`py-1 text-lg font-semibold ${
											uploadStage === n && 'bg-primary/60'
										}`}
										key={n}
										onClick={() => onStageChange(n)}
										variant={'secondary'}
									>
										{n}
									</Button>
								))}
							</div>
						</div>
						<Input
							className={`font-mono text-[14px] font-semibold`}
							label="clan.sessions.stageDate"
							onChange={(e) => onDateChange(e.target.value)}
							type="date"
							value={uploadDate}
						/>
						<div className="flex flex-col gap-2">
							<p className="text-sm font-semibold">
								{t('clan.sessions.screenshotLabel')}
							</p>
							<label className="border-primary/50 hover:bg-accent/10 inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed px-3 py-3 text-sm font-semibold transition-colors">
								<Icon
									className="text-lg"
									icon="lucide:image-plus"
								/>
								{uploadFiles
									? t('clan.sessions.fileSelected', {
											name: uploadFiles.name,
										})
									: t('clan.sessions.selectFile')}
								<input
									accept="image/png,image/jpeg,image/webp"
									className="hidden"
									disabled={uploading}
									onChange={(e) =>
										onFilesChange(
											e.target.files?.[0] ?? null
										)
									}
									type="file"
								/>
							</label>
						</div>
					</div>
				</Modal.Body>
				<Modal.Footer>
					<Modal.Close>{t('clan.common.cancel')}</Modal.Close>
					<Modal.Action
						className="gap-2"
						closeOnClick
						disabled={!uploadFiles || uploading}
						onClick={onUpload}
					>
						{uploading ? (
							<Icon
								className="animate-spin text-base"
								icon="lucide:loader-circle"
							/>
						) : (
							<Icon className="text-base" icon="lucide:upload" />
						)}
						{t('clan.sessions.upload')}
					</Modal.Action>
				</Modal.Footer>
			</Modal.Content>
		</Modal.Root>
	)
}
