'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { Combobox } from '@/components/app-ui/combobox'
import Input from '@/components/app-ui/input'
import { Textarea } from '@/components/ui'
import { Faction, QuestType } from '@/entities/article'

export type QuestFieldsValue = {
	quest_name: string
	quest_type: QuestType
	reward_text: string
	reward_money: string
	faction: Faction | null
}

export function QuestArticleFields({
	value,
	onChange,
}: {
	value: QuestFieldsValue
	onChange: (value: QuestFieldsValue) => void
}) {
	const t = useTranslations('articles.quest')
	const patch = (next: Partial<QuestFieldsValue>) =>
		onChange({ ...value, ...next })
	const questTypeOptions = [
		{ value: QuestType.STORY, label: t('story') },
		{ value: QuestType.SIDE, label: t('side') },
	]
	const factionOptions = [
		{ value: Faction.BANDITS, label: t('bandits') },
		{ value: Faction.STALKERS, label: t('stalkers') },
		{ value: Faction.ALL, label: t('all') },
	]

	return (
		<section className="border-border/70 bg-card mx-2 flex flex-col gap-4 rounded-3xl border p-5">
			<div className="flex items-center gap-3">
				<span className="border-border/70 text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-xl border bg-white/2">
					<Icon className="text-base" icon="lucide:map-pinned" />
				</span>
				<h2 className="text-[0.8125rem] text-white">{t('details')}</h2>
			</div>
			<div className="grid gap-3 md:grid-cols-2">
				<Input
					label="articles.quest.name"
					onChange={(e) => patch({ quest_name: e.target.value })}
					value={value.quest_name}
				/>
				<Combobox
					className="py-0.5"
					onValueChange={(questType) => {
						if (questType)
							patch({ quest_type: questType as QuestType })
					}}
					options={questTypeOptions}
					placeholder="articles.quest.type"
					translateOptions={false}
					value={value.quest_type}
				/>
				<Combobox
					className="py-0.5"
					onValueChange={(faction) => {
						patch({
							faction: faction ? (faction as Faction) : null,
						})
					}}
					options={factionOptions}
					placeholder="articles.quest.faction"
					translateOptions={false}
					value={value.faction ?? ''}
				/>
				<Input
					label="articles.quest.money"
					min={0}
					onChange={(e) => patch({ reward_money: e.target.value })}
					type="number"
					value={value.reward_money}
				/>
			</div>
			<Textarea
				className="min-h-10 flex-1 resize-none"
				onChange={(e) => patch({ reward_text: e.target.value })}
				placeholder={t('rewardText')}
				value={value.reward_text}
			/>
		</section>
	)
}
