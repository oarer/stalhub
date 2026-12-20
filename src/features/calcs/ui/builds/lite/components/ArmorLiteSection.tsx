'use client'

import { Icon } from '@iconify/react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/app-ui/button'
import Input from '@/components/app-ui/input'
import {
	InfoColor,
	type Item,
	infoColorMap,
	type Locale,
} from '@/entities/items'
import { getItemIcon } from '@/lib/itemIcon'
import type { Armor } from '@/types/build.type'
import { messageToString } from '@/utils/itemUtils'

type ArmorLiteSectionProps = {
	armor: Armor | null
	armorItems: Item[]
	locale: Locale
	onSetArmor: (id: string, level?: number) => void
	onRemoveArmor: () => void
	onOpenPicker: (previewId: string | null) => void
}

export function ArmorLiteSection({
	armor,
	armorItems,
	locale,
	onSetArmor,
	onRemoveArmor,
	onOpenPicker,
}: ArmorLiteSectionProps) {
	const t = useTranslations()

	const armorItem = armor
		? (armorItems.find((item) => item.id === armor.id) ?? null)
		: null

	if (!armor?.id || !armorItem) {
		return (
			<div className="flex gap-4">
				<div className="relative h-32 w-32">
					<Image
						alt="armor placeholder"
						className="object-contain"
						fetchPriority="high"
						fill
						priority
						src="/public/images/other/armor_placeholder.png"
					/>
				</div>
				<div className="flex flex-col justify-center gap-10">
					<h2 className="text-foreground">{t('build.no_armor')}</h2>
					<Button
						onClick={() => onOpenPicker(null)}
						variant="secondary"
					>
						{t('build.pick_armor')}
					</Button>
				</div>
			</div>
		)
	}

	return (
		<div className="flex gap-4">
			<div className="relative h-32 w-32">
				<Image
					alt="Armor"
					className="object-contain"
					fill
					src={`https://cdn.stalhub.dev/db${getItemIcon(armorItem)}`}
				/>
			</div>
			<div className="flex flex-col gap-3">
				<h2
					className="text-[13px] font-medium"
					style={{
						color:
							infoColorMap[armorItem.color as InfoColor] ||
							InfoColor.DEFAULT,
					}}
				>
					{messageToString(armorItem.name, locale)}
				</h2>
				<div className="flex items-center gap-2">
					<Button
						className="size-8 font-mono"
						onClick={() => onSetArmor(armor.id, 0)}
						size="sm"
						variant="secondary"
					>
						0
					</Button>
					<Button
						className="size-8 font-mono"
						onClick={() => onSetArmor(armor.id, 15)}
						size="sm"
						variant="secondary"
					>
						15
					</Button>
					<Button
						className="size-8 p-2"
						onClick={() => onOpenPicker(armor.id)}
						size="icon-sm"
						variant="ghost"
					>
						<Icon className='text-sm' icon="lucide:repeat" />
					</Button>
					<Button
						className="ring-transparent"
						onClick={onRemoveArmor}
						size="icon-sm"
						variant="danger"
					>
						<Icon className='text-sm' icon="lucide:trash-2" />
					</Button>
				</div>
				<Input
					label="ui.input_sharpening"
					max={15}
					min={0}
					onChange={(e) =>
						onSetArmor(armor.id, Number(e.target.value))
					}
					type="number"
					value={armor.level}
				/>
			</div>
		</div>
	)
}
