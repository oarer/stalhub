'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { memo } from 'react'
import { Button } from '@/components/app-ui/button'
import { Card } from '@/components/app-ui/card'
import { Combobox } from '@/components/app-ui/combobox'
import { Divider } from '@/components/ui'
import Input from '@/components/app-ui/input'
import { Slider } from '@/components/ui'
import {
	getGroupModules,
	getModuleByKey,
	getModuleCosts,
	getModuleStatValue,
	getRarityByQuality,
	QUALITY_MAX,
	QUALITY_MIN,
	RARITY_COLORS,
} from '@/features/modules'
import { cn } from '@/shared/lib/cn'
import type { ModuleGroupKey, ModuleSlotConfig } from '@/types/module.type'

function formatStat(value: number, _type: string): string {
	const sign = value > 0 ? '+' : ''
	return `${sign}${value.toFixed(3)}%`
}

interface ModuleGroupCardProps {
	group: ModuleGroupKey
	slot: ModuleSlotConfig
	onSelect: (moduleKey: string) => void
	onQuality: (quality: number) => void
	onReset: () => void
}

export const ModuleGroupCard = memo(function ModuleGroupCard({
	group,
	slot,
	onSelect,
	onQuality,
	onReset,
}: ModuleGroupCardProps) {
	const module = getModuleByKey(group, slot.moduleKey)
	const rarity = getRarityByQuality(slot.quality)
	const costs = getModuleCosts(slot.quality)
	const t = useTranslations()

	const moduleOptions = getGroupModules(group).map((m) => ({
		value: m.key,
		label: m.lines.ru,
	}))

	const label =
		group === 'add-on'
			? t('modules.groupAddOn')
			: group === 'deviation'
				? t('modules.groupDeviation')
				: t('modules.groupConcept')

	return (
		<Card.Root>
			<div className="flex items-center justify-between gap-2">
				<p className="text-foreground text-sm font-medium dark:text-neutral-300">
					{label}
				</p>
				{slot.moduleKey && (
					<Button
						className="p-2 ring-0"
						onClick={onReset}
						size={'sm'}
						title={t('modules.reset')}
						variant={'danger'}
					>
						<Icon icon="lucide:x" />
					</Button>
				)}
			</div>

			<Combobox
				emptyText="modules.picker_empty"
				onValueChange={onSelect}
				options={moduleOptions}
				placeholder="modules.picker_placeholder"
				searchPlaceholder="modules.picker_search"
				value={slot.moduleKey}
			/>

			{!module ? (
				<p className="text-foreground py-2 text-center text-sm font-medium">
					{t('modules.not_selected')}
				</p>
			) : (
				<>
					<div className="flex flex-col gap-1">
						<p className="text-lg font-medium">{module.lines.ru}</p>
						{module.description && (
							<p className="text-primary text-xs font-medium">
								{module.description.ru}
							</p>
						)}
					</div>

					<div className="flex flex-col gap-1.5">
						<div className="flex items-center gap-2">
							<Input
								label="modules.quality"
								max={QUALITY_MAX}
								min={QUALITY_MIN}
								onChange={(e) => {
									const parsed = Number(e.target.value)
									if (!Number.isNaN(parsed)) {
										onQuality(
											Math.max(
												QUALITY_MIN,
												Math.min(QUALITY_MAX, parsed)
											)
										)
									}
								}}
								step="0.01"
								type="number"
								value={slot.quality}
							/>
							<span
								className="bg-accent/50 rounded px-3 py-2 text-sm font-medium"
								style={{ color: RARITY_COLORS[rarity] }}
							>
								{t(`arts.ART_QUALITY_${rarity.toUpperCase()}`)}
							</span>
						</div>

						<Slider
							max={QUALITY_MAX}
							min={QUALITY_MIN}
							onValueChange={onQuality}
							step={0.01}
							value={slot.quality}
						/>
					</div>

					<div className="flex flex-col gap-1 rounded-lg bg-neutral-800/30 p-2.5">
						{module.stats.map((stat) => {
							const value = getModuleStatValue(stat, slot.quality)
							return (
								<div
									className="flex items-center justify-between gap-2 text-sm"
									key={stat.key}
								>
									<span className="font-medium">
										{stat.lines.ru}
									</span>
									<span
										className={cn(
											'text-sm font-medium',
											'font-mono',
											stat.type === 'negative'
												? 'text-red-400'
												: stat.type === 'special'
													? 'text-blue-400'
													: 'text-green-400'
										)}
									>
										{formatStat(value, stat.type)}
									</span>
								</div>
							)
						})}
					</div>
					<Divider />
					<div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
						<div className="flex justify-between">
							<span className="text-foreground font-medium">
								{t('modules.reroll')}
							</span>
							<span className={`font-mono font-medium`}>
								{costs.reroll}
							</span>
						</div>
						<div className="flex justify-between">
							<span className="text-foreground font-medium">
								{t('modules.disassemble')}
							</span>
							<span className={`font-mono font-medium`}>
								{costs.disassemble}
							</span>
						</div>
						<div className="flex justify-between">
							<span className="text-foreground font-medium">
								{t('modules.restore')}
							</span>
							<span className={`font-mono font-medium`}>
								{costs.restore}
							</span>
						</div>
						<div className="flex justify-between">
							<span className="text-foreground font-medium">
								{t('modules.category')}
							</span>
							<span className={`font-mono font-medium`}>
								{costs.category}
							</span>
						</div>
					</div>
				</>
			)}
		</Card.Root>
	)
})
