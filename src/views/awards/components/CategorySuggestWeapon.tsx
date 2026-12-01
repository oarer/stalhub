'use client'

import { Icon } from '@iconify/react'
import { useQuery } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'motion/react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import { toast } from '@/components/ui/Toast'
import { useDebounce } from '@/hooks/useDebounce'
import { useSuggestNomineeMutation } from '@/queries/awards/awards.queries'
import { AwardApiError, awardsService } from '@/services/awards/awards.service'
import type { AwardWeaponCandidate } from '@/types/awards.type'
import { weaponColor } from '../utils/weapon-color'

export function CategorySuggestWeapon({ categoryId }: { categoryId: string }) {
	const t = useTranslations()
	const [query, setQuery] = useState('')
	const [selected, setSelected] = useState<AwardWeaponCandidate | null>(null)
	const mutation = useSuggestNomineeMutation()
	const debounced = useDebounce(query.trim(), 300)
	const search = useQuery({
		queryKey: ['awards', 'weapons', 'search', debounced],
		queryFn: ({ signal }) => awardsService.searchWeapons(debounced, signal),
		enabled: debounced.length >= 2,
		staleTime: 60_000,
		retry: false,
	})

	const options = selected ? [] : (search.data?.items ?? [])

	const submit = () => {
		if (!selected) return
		mutation.mutate(
			{
				category_id: categoryId,
				weapon_id: selected.id,
			},
			{
				onSuccess: () => {
					toast.success(t('awards.suggestWeapon.submitted'))
					setQuery('')
					setSelected(null)
				},
				onError: (e) => {
					if (!(e instanceof AwardApiError)) {
						toast.error(t('awards.voteUnavailable'))
						return
					}
					const code = e.payload?.code
					if (e.status === 409)
						toast.error(t('awards.suggestWeapon.alreadyExists'))
					else if (e.status === 429) {
						if (e.payload?.cooldown_seconds) {
							toast.error(
								t('awards.suggestWeapon.cooldown', {
									seconds: e.payload.cooldown_seconds,
								})
							)
						} else {
							toast.error(t('awards.suggestWeapon.tooMany'))
						}
					} else if (e.status === 400)
						toast.error(t('awards.suggestWeapon.capExceeded'))
					else if (e.status === 422 && code === 'invalid_weapon')
						toast.error(t('awards.suggestWeapon.notFound'))
					else if (e.status === 403) toast.error(t('awards.notExbo'))
					else if (e.status === 401)
						toast.error(t('awards.authRequired'))
					else toast.error(t('awards.voteUnavailable'))
				},
			}
		)
	}

	return (
		<Card.Root>
			<div className="flex flex-col gap-1">
				<p className="text-primary text-xs font-semibold tracking-[0.18em] uppercase">
					{t('awards.suggestWeapon.title')}
				</p>
				<p className="text-muted-foreground text-xs">
					{t('awards.suggestWeapon.hint')}
				</p>
			</div>
			<div className="flex flex-col gap-2 sm:flex-row sm:items-end">
				<div className="flex-1">
					<Input
						label={t('awards.suggestWeapon.placeholder')}
						onChange={(e) => {
							setQuery(e.target.value)
							setSelected(null)
						}}
						value={query}
					/>
				</div>
				<Button
					className="h-10 shrink-0 gap-2"
					disabled={!selected}
					loading={mutation.isPending}
					onClick={submit}
				>
					<Icon icon="lucide:send" />
					{t('awards.suggestWeapon.submit')}
				</Button>
			</div>
			<AnimatePresence initial={false}>
				{selected && (
					<motion.div
						animate={{ opacity: 1, y: 0 }}
						className="border-primary/30 bg-primary/5 flex items-center gap-3 rounded-xl border p-3"
						exit={{ opacity: 0, y: -4 }}
						initial={{ opacity: 0, y: -4 }}
						key={selected.id}
						layout
					>
						<img
							alt=""
							className="size-12 rounded-lg object-contain"
							src={selected.icon_url}
						/>
						<p
							className="truncate font-semibold"
							style={{ color: weaponColor(selected.color) }}
						>
							{selected.name}
						</p>
					</motion.div>
				)}
			</AnimatePresence>
			{search.isFetching && !selected && (
				<p className="text-muted-foreground text-sm">
					{t('awards.suggestWeapon.searching')}
				</p>
			)}
			{!selected &&
				debounced.length >= 2 &&
				!search.isFetching &&
				options.length === 0 && (
					<p className="text-muted-foreground text-sm">
						{t('awards.suggestWeapon.empty')}
					</p>
				)}
			{options.length > 0 && (
				<div className="flex max-h-72 flex-col gap-2 overflow-y-auto pr-1">
					{options.map((option, index) => (
						<motion.button
							animate={{ opacity: 1, y: 0 }}
							className="bg-card border-primary/20 hover:border-primary/40 flex w-full cursor-pointer items-center gap-3 rounded-xl border-2 p-3 text-left transition-colors"
							initial={{ opacity: 0, y: 6 }}
							key={option.id}
							onClick={() => {
								setSelected(option)
								setQuery(option.name)
							}}
							transition={{ duration: 0.18, delay: index * 0.03 }}
							type="button"
						>
							<img
								alt=""
								className="size-10 rounded-lg object-contain"
								src={option.icon_url}
							/>
							<span
								className="truncate font-semibold"
								style={{
									color: weaponColor(option.color),
								}}
							>
								{option.name}
							</span>
						</motion.button>
					))}
				</div>
			)}
		</Card.Root>
	)
}
