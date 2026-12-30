'use client'

import { Icon } from '@iconify/react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { memo } from 'react'
import { Button } from '@/components/app-ui/button'
import { toast } from '@/components/ui'
import type { Item, Locale } from '@/entities/items'
import { InfoColor, infoColorMap } from '@/entities/items'
import { getItemIcon } from '@/lib/itemIcon'
import { cn } from '@/shared/lib/cn'
import type { Art } from '@/types/build.type'
import { messageToString } from '@/utils/itemUtils'

type ArtifactSlotRowProps = {
	index: number
	instanceId: string | null
	art: Art | null
	item: Item | null
	locale: Locale
	isSelected: boolean
	copyMode?: boolean
	onSelectSlot: (index: number) => void
	onOpenModal: () => void
	onRemove?: (instanceId: string) => void
	setCopyMode: React.Dispatch<React.SetStateAction<boolean>>
}

const ArtifactSlotRow = memo(function ArtifactSlotRow({
	index,
	instanceId,
	art,
	item,
	locale,
	isSelected,
	copyMode,
	onSelectSlot,
	onOpenModal,
	onRemove,
	setCopyMode,
}: ArtifactSlotRowProps) {
	const t = useTranslations()

	const qualityClass = art?.quality_class
	const colorHex =
		qualityClass !== undefined
			? infoColorMap[qualityClass]
			: InfoColor.DEFAULT

	const isCopied = copyMode && isSelected

	const borderColor = isCopied
		? 'color-mix(in oklch, var(--primary) 50%, transparent)'
		: isSelected
			? colorHex !== InfoColor.DEFAULT
				? `${colorHex}80`
				: 'color-mix(in oklch, var(--primary) 50%, transparent)'
			: !instanceId
				? 'var(--muted)'
				: copyMode
					? 'var(--muted)'
					: colorHex
						? `${colorHex}4D`
						: 'var(--muted)'

	return (
		<div
			className={cn(
				'bg-card/25 hover:bg-card flex w-full cursor-pointer items-center rounded-xl border px-2 py-1.5 backdrop-blur-sm transition-all duration-500'
			)}
			onClick={() => {
				if (copyMode) {
					if (isSelected) {
						setCopyMode(false)
						toast.dismiss('copy-mode')
					} else {
						onSelectSlot(index)
					}
					return
				}
				onSelectSlot(index)
				if (!instanceId) onOpenModal()
			}}
			onKeyDown={(e) => {
				if (e.key === 'Enter' || e.key === ' ') {
					e.preventDefault()
					e.currentTarget.click()
				}
			}}
			role="button"
			style={{
				backgroundColor: instanceId ? `${colorHex}22` : undefined,
				borderColor: borderColor,
			}}
			tabIndex={0}
		>
			{item ? (
				<div className="flex w-full min-w-0 items-center justify-between gap-1 sm:gap-2">
					<div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2">
						<Image
							alt={messageToString(item.name, locale)}
							className="size-7 shrink-0 sm:size-8"
							height={32}
							src={`https://cdn.stalhub.dev/db${getItemIcon(item)}`}
							width={32}
						/>
						<p
							className="min-w-0 truncate text-sm transition-colors sm:max-w-sm"
							style={{ color: colorHex }}
						>
							{messageToString(item.name, locale)}
						</p>

						{art?.potential !== 0 && (
							<span
								className={`shrink-0 font-mono text-xs transition-colors sm:text-sm`}
								style={{ color: colorHex }}
							>
								+{art?.potential}
							</span>
						)}

						<span
							className={`shrink-0 font-mono text-xs transition-colors sm:text-sm`}
							style={{ color: colorHex }}
						>
							{art?.percent}%
						</span>
					</div>

					<div className="flex shrink-0 items-center gap-0.5 sm:gap-2">
						<Button
							className="size-7 sm:size-10"
							onClick={(e) => {
								e.stopPropagation()

								if (copyMode) {
									if (isSelected) {
										setCopyMode(false)
										toast.dismiss('copy-mode')
									} else {
										onSelectSlot(index)
									}
									return
								}

								onSelectSlot(index)
								setCopyMode(true)
								toast.info(t('build.toast_copy'), {
									id: 'copy-mode',
									duration: Infinity,
								})
							}}
							size={'icon-sm'}
							title={t('build.labels.copy')}
							variant="ghost"
						>
							<Icon
								className="size-3.5 sm:size-4"
								icon="lucide:copy"
							/>
						</Button>

						<Button
							className="size-7 sm:size-10"
							onClick={(e) => {
								e.stopPropagation()
								onSelectSlot(index)
								onOpenModal()
							}}
							size={'icon-sm'}
							title={t('build.labels.swap')}
							variant="ghost"
						>
							<Icon
								className="size-3.5 sm:size-4"
								icon="lucide:repeat"
							/>
						</Button>

						<Button
							className="size-7 sm:size-10"
							onClick={(e) => {
								e.stopPropagation()
								onRemove?.(instanceId!)
							}}
							size={'icon-sm'}
							title={t('build.labels.delete')}
							variant="danger"
						>
							<Icon
								className="size-3.5 sm:size-4"
								icon="lucide:trash-2"
							/>
						</Button>
					</div>
				</div>
			) : (
				<div className="flex flex-col items-center py-1.5">
					<p className="text-foreground/70 text-sm">
						{t('build.empty_slot')}
					</p>
				</div>
			)}
		</div>
	)
})

export { ArtifactSlotRow }
