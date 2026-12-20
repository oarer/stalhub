'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { cn } from '@/shared/lib/cn'
import { resolveImageUrl } from '@/lib/imageUrl'

interface BadgeImageUploadProps {
	value?: string | null
	uploading?: boolean
	onFile: (file: File) => void
	className?: string
}

export default function BadgeImageUpload({
	value,
	uploading = false,
	onFile,
	className,
}: BadgeImageUploadProps) {
	const t = useTranslations('admin.badges')
	const [dragging, setDragging] = useState(false)
	const preview = resolveImageUrl(value)

	const pick = (files: FileList | null) => {
		const file = files?.[0]
		if (file && !uploading) onFile(file)
	}

	return (
		<label
			className={cn(
				'group border-primary/35 bg-muted/20 focus-within:ring-primary/50 hover:border-primary/70 hover:bg-primary/5 relative flex min-h-24 cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border-2 border-dashed p-3 text-center transition-colors focus-within:ring-2',
				dragging && 'border-primary bg-primary/10',
				uploading && 'cursor-progress',
				className
			)}
			onDragEnter={(event) => {
				event.preventDefault()
				if (!uploading) setDragging(true)
			}}
			onDragLeave={(event) => {
				event.preventDefault()
				setDragging(false)
			}}
			onDragOver={(event) => {
				event.preventDefault()
				if (!uploading) setDragging(true)
			}}
			onDrop={(event) => {
				event.preventDefault()
				setDragging(false)
				pick(event.dataTransfer.files)
			}}
		>
			<input
				accept="image/png,image/jpeg,image/webp,image/gif"
				className="sr-only"
				disabled={uploading}
				onChange={(event) => {
					pick(event.target.files)
					event.target.value = ''
				}}
				type="file"
			/>
			{preview ? (
				<>
					<img
						alt=""
						className="size-16 rounded-lg object-cover"
						src={preview}
					/>
					<span className="text-muted-foreground flex items-center gap-1 text-xs font-medium">
						<Icon icon="lucide:refresh-cw" />
						{t('replaceImage')}
					</span>
				</>
			) : (
				<>
					<span className="bg-primary/10 text-primary flex size-9 items-center justify-center rounded-lg">
						<Icon className="text-lg" icon="lucide:image-up" />
					</span>
					<span className="flex flex-col gap-0.5">
						<span className="text-xs font-semibold">
							{t('uploadImage')}
						</span>
						<span className="text-muted-foreground text-[10px]">
							{t('imageHint')}
						</span>
					</span>
				</>
			)}
			{uploading && (
				<span className="bg-background/80 absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 backdrop-blur-sm">
					<Icon
						className="text-primary animate-spin text-xl"
						icon="lucide:loader-circle"
					/>
					<span className="text-xs font-medium">
						{t('uploadingImage')}
					</span>
				</span>
			)}
		</label>
	)
}
