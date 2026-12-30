'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { memo } from 'react'
import { Alert } from '@/components/ui'
import { Button } from '@/components/ui'
import { Card } from '@/components/ui'
import { Combobox, type ComboboxOption } from '@/components/ui'
import { DropdownMenu } from '@/components/ui'
import { Input } from '@/components/ui'
import { useBuildStore } from '@/entities/build'
import type { ArtQuality, Locale, Message } from '@/entities/items'
import { InfoColor, infoColorMap } from '@/entities/items'
import {
	getArtQualityCandidates,
	getMaxaddsFromPotential,
} from '@/features/calcs/ui/builds/utils/artCalculations'
import type { ParsedItem, StatBreakdown } from '@/types/artifact.type'
import { percentButtons, potentialButtons } from '@/types/build.type'
import type { DropdownItem } from '@/types/ui/dropdown.type'
import { messageToString } from '@/utils/itemUtils'
import { roundNumber } from '../model/components/hooks/buildStatsUtils'
import { BUILD_HIDDEN_STAT_KEYS } from '../model/components/hooks/itemStatsUtils'

type ArtifactStatsPanelProps = {
	art: {
		instance_id: string
		item_id: string
		percent: number
		potential: number
		selected_stats: (string | null)[]
		quality_class?: ArtQuality
	} | null
	stats: Record<string, StatBreakdown> | null
	parsed: ParsedItem | null
	itemName?: Message
	color?: ArtQuality
	percentState: number
	potentialState: number
	qualityOverrides: Record<string, ArtQuality | undefined>
	onPercentChange: (value: number) => void
	onPotentialChange: (value: number) => void
	onPercentInputChange: (value: number) => void
	onPotentialInputChange: (value: number) => void
	onQualitySelect: (
		instanceId: string | undefined,
		choice: ArtQuality
	) => void
	onSelectedStatsChange: (values: string[]) => void
	addOptions: ComboboxOption[]
	locale: Locale
	container: string | null
}

export const ArtifactStatsPanel = memo(function ArtifactStatsPanel({
	art,
	stats,
	parsed,
	itemName,
	color,
	percentState,
	potentialState,
	qualityOverrides,
	onPercentChange,
	onPotentialChange,
	onPercentInputChange,
	onPotentialInputChange,
	onQualitySelect,
	onSelectedStatsChange,
	addOptions,
	locale,
	container,
}: ArtifactStatsPanelProps) {
	const t = useTranslations()
	const sicknessDisplay = useBuildStore(
		(s) => s.defaults.sicknessDisplay ?? 'new'
	)
	const legacyAccumulation = sicknessDisplay === 'old'

	if (!art || !stats || Object.keys(stats).length === 0) {
		return (
			<Alert.Root variant="default">
				<Alert.Description>
					<p className="text-muted-foreground text-lg">
						{t('modals.builds.no_data')}
					</p>

					{!container && (
						<p className="text-destructive mt-2 text-lg">
							{t('build.needed_cont')}
						</p>
					)}
				</Alert.Description>
			</Alert.Root>
		)
	}

	return (
		<div className="flex flex-col gap-2">
			<div className="flex w-full items-center justify-between">
				<div className="flex items-center gap-2">
					<div
						className="w-[2.5px] shrink-0 self-stretch"
						style={{
							backgroundColor:
								infoColorMap[color as ArtQuality] ||
								InfoColor.DEFAULT,
						}}
					/>
					<Card.Title
						as="h3"
						className="text-primary max-w-67 truncate text-lg leading-none"
						style={{
							color:
								infoColorMap[color as ArtQuality] ||
								InfoColor.DEFAULT,
						}}
					>
						{messageToString(itemName, locale)}
					</Card.Title>
				</div>
				<div className="flex items-center gap-2">
					<QualityDropdown
						art={art}
						onQualitySelect={onQualitySelect}
						percentState={percentState}
						qualityOverrides={qualityOverrides}
					/>
				</div>
			</div>

			<div className="flex flex-col gap-4">
				<div className="flex flex-col gap-1">
					{Object.values(stats)
						.filter(
							(s) =>
								Number(s.final) !== 0 &&
								!BUILD_HIDDEN_STAT_KEYS.has(s.key)
						)
						.map((s) => {
							const label = parsed?.displayNames?.[s.key] ?? s.key
							const isAccumulation = s.key
								.toLowerCase()
								.includes('accumulation')
							const shownValue =
								s.final /
								(isAccumulation && legacyAccumulation ? 20 : 1)
							const rounded = roundNumber(shownValue)
							return (
								<div
									className="flex justify-between"
									key={s.key}
								>
									<p className="text-[13px]">{label}</p>
									<p
										className="font-mono text-sm"
										style={
											s.color
												? { color: `#${s.color}` }
												: undefined
										}
									>
										{rounded > 0 ? '+' : ''}
										{rounded}
										{s.isPercent ? '%' : ''}
									</p>
								</div>
							)
						})}
				</div>

				<div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
					<div className="grid w-full grid-cols-3 gap-2 md:w-auto">
						{percentButtons.map((p) => (
							<Button
								className="w-full min-w-12 font-mono md:w-auto"
								key={p.value}
								onClick={() => onPercentChange(p.value)}
								size="sm"
								variant="secondary"
							>
								<span className="text-sm">{p.value}</span>
							</Button>
						))}
					</div>
					<Input
						className="min-w-30"
						containerClass="w-full md:w-auto"
						label="modals.builds.quality"
						max={190}
						min={85}
						onChange={(e) =>
							onPercentInputChange(Number(e.target.value))
						}
						type="number"
						value={percentState}
					/>
				</div>

				<div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
					<div className="grid w-full grid-cols-2 gap-2 md:w-auto md:grid-cols-4">
						{potentialButtons.map((p) => (
							<Button
								className="w-full min-w-9 font-mono md:w-auto"
								key={p}
								onClick={() => onPotentialChange(p)}
								size="sm"
								variant="secondary"
							>
								<span className="text-sm">{p}</span>
							</Button>
						))}
					</div>
					<Input
						className="min-w-30"
						containerClass="w-full md:w-auto"
						label="modals.builds.potential"
						max={15}
						min={0}
						onChange={(e) =>
							onPotentialInputChange(Number(e.target.value))
						}
						type="number"
						value={potentialState}
					/>
				</div>

				<Combobox
					maxSelected={
						getMaxaddsFromPotential(art.potential) +
						(addOptions.length > 3 ? 1 : 0)
					}
					multiple
					onValuesChange={onSelectedStatsChange}
					options={addOptions}
					placeholder="ui.combobox.addStats.placeholder"
					translateOptions={false}
					values={(art.selected_stats ?? []).filter(
						(v): v is string => typeof v === 'string'
					)}
				/>
			</div>
		</div>
	)
})

function QualityDropdown({
	art,
	percentState,
	qualityOverrides,
	onQualitySelect,
}: {
	art: { instance_id: string; percent: number; quality_class?: ArtQuality }
	percentState: number
	qualityOverrides: Record<string, ArtQuality | undefined>
	onQualitySelect: (
		instanceId: string | undefined,
		choice: ArtQuality
	) => void
}) {
	const t = useTranslations()
	const candidates = getArtQualityCandidates(art.percent ?? percentState)
	if (candidates.length <= 1) return null

	const instanceId = art.instance_id
	const override = instanceId ? qualityOverrides[instanceId] : undefined
	const current = override ?? art.quality_class

	const items: DropdownItem[] = candidates.map((q) => {
		const colorHex = infoColorMap[q as ArtQuality] ?? InfoColor.DEFAULT

		return {
			key: q,
			content: (
				<Button
					className="h-auto w-full justify-between px-0 text-current hover:bg-transparent"
					onClick={() => onQualitySelect(instanceId, q as ArtQuality)}
					variant="ghost"
				>
					<div className="flex items-center gap-2">
						<div
							className="h-4 w-4 rounded-sm"
							style={{ background: colorHex }}
						/>
						<p className="text-[13px]" style={{ color: colorHex }}>
							{t(`arts.${q}`)}
						</p>
					</div>

					{current === q && (
						<Icon className="text-lg" icon="lucide:check" />
					)}
				</Button>
			),
		}
	})

	const currentColorHex =
		infoColorMap[current as ArtQuality] ?? InfoColor.DEFAULT

	return (
		<DropdownMenu
			blur={false}
			className="px-2 py-0.5 text-[15px]"
			icon={currentColorHex}
			items={items}
			placement="bottom-start"
			title="modals.builds.quality"
		/>
	)
}
