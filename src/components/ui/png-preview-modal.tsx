'use client'

import { Icon } from '@iconify/react'
import Image from 'next/image'
import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import { Button } from './button'
import { LightBox } from './lightbox'
import { Modal } from './modal'

export interface PngPreviewModalProps {
	open: boolean
	previewUrl: string | null
	onOpenChange: (open: boolean) => void
	onCopy: () => void
	onDownload: () => void
	title: ReactNode
	alt: string
	closeLabel: ReactNode
	copyLabel: ReactNode
	downloadLabel: ReactNode
	imageClassName?: string
}

export function PngPreviewModal({
	open,
	previewUrl,
	onOpenChange,
	onCopy,
	onDownload,
	title,
	alt,
	closeLabel,
	copyLabel,
	downloadLabel,
	imageClassName,
}: PngPreviewModalProps) {
	return (
		<Modal.Root onOpenChange={onOpenChange} open={open}>
			<Modal.Content fullScreen={false}>
				<Modal.Header>
					<Modal.Title className="flex items-center gap-2">
						<Icon icon="lucide:image" />
						{title}
					</Modal.Title>
				</Modal.Header>
				<Modal.Body>
					{previewUrl ? (
						<LightBox.Root>
							<LightBox.Trigger asChild>
								<Image
									alt={alt}
									className={cn(
									'border-border/70 h-auto max-h-[60dvh] w-full max-w-full rounded-2xl border object-contain',
									imageClassName
									)}
									height={600}
									priority
									src={previewUrl}
									width={900}
								/>
							</LightBox.Trigger>
							<LightBox.Content alt={alt} src={previewUrl} />
						</LightBox.Root>
					) : null}
				</Modal.Body>
				<Modal.Footer>
					<Modal.Close>{closeLabel}</Modal.Close>
					<Button
						className="flex items-center gap-2"
						onClick={onCopy}
						variant="secondary"
					>
						<Icon icon="lucide:copy" />
						{copyLabel}
					</Button>
					<Button
						className="flex items-center gap-2"
						onClick={onDownload}
						variant="primary"
					>
						<Icon icon="lucide:download" />
						{downloadLabel}
					</Button>
				</Modal.Footer>
			</Modal.Content>
		</Modal.Root>
	)
}
