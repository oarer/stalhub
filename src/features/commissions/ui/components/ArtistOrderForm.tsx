'use client'

import { Icon } from '@iconify/react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Button } from '@/components/app-ui/button'
import { Card } from '@/components/app-ui/card'
import { CheckBox } from '@/components/app-ui/checkbox'
import { CLink } from '@/components/ui'
import {
	type ArtistProfile,
	commissionService as api,
	type CommissionFile,
	commissionMoney,
} from '@/entities/commission'
import { useAuthStore } from '@/entities/session'
import { Area, Feedback, Field, FilePicker } from './shared'

export function ArtistOrderForm({ artist }: { artist: ArtistProfile }) {
	const t = useTranslations('commissions')
	const user = useAuthStore((s) => s.user)
	const router = useRouter()
	const client = useQueryClient()
	const [selected, setSelected] = useState<string[]>([])
	const [step, setStep] = useState(0)
	const [title, setTitle] = useState('')
	const [brief, setBrief] = useState('')
	const [files, setFiles] = useState<CommissionFile[]>([])
	const [busy, setBusy] = useState(false)
	const [agree, setAgree] = useState(false)
	const [key] = useState(() => crypto.randomUUID())
	const items = artist.prices.filter((p) => p.id && selected.includes(p.id))
	const total = items.reduce((sum, p) => sum + p.amount, 0)
	const mutation = useMutation({
		mutationFn: () =>
			api.create({
				key,
				artist_id: artist.user_id,
				profile_version: artist.version,
				price_ids: selected,
				title,
				brief,
				file_ids: files.map((f) => f.id),
			}),
		onSuccess: ({ id }) => router.push(`/me/commissions/${id}`),
		onError: () => {
			setAgree(false)
			void client.invalidateQueries({
				queryKey: ['artists', artist.user.username],
			})
		},
	})
	return (
		<form
			onSubmit={(e) => {
				e.preventDefault()
				mutation.mutate()
			}}
		>
			<Card.Root className="flex flex-col gap-4">
				<div className="flex items-center gap-3.5">
					<span className="border-border/70 text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-xl border bg-white/2">
						<Icon
							className="text-base"
							icon={
								step
									? 'lucide:clipboard-list'
									: 'lucide:palette'
							}
						/>
					</span>
					<h2 className="text-[0.8125rem] text-white">
						{t(step ? 'briefStep' : 'choose')}
					</h2>
				</div>
				{!step ? (
					<>
						<fieldset
							className="flex flex-col gap-3"
							disabled={!artist.accepting || mutation.isPending}
						>
							<legend className="sr-only">{t('prices')}</legend>
							{artist.prices.map((price) => {
								const checked = selected.includes(
									price.id ?? ''
								)
								return (
									<div
										className={`smooth flex items-start gap-3 rounded-2xl border p-3 transition-colors ${checked ? 'border-primary/60 bg-primary/10' : 'border-border/70 bg-white/2'}`}
										key={price.id}
									>
										<CheckBox
											aria-label={price.title}
											checked={checked}
											className="mt-1"
											onCheckedChange={(value) => {
												setSelected(
													value
														? [
																...selected,
																price.id ?? '',
															]
														: selected.filter(
																(id) =>
																	id !==
																	price.id
															)
												)
												setAgree(false)
											}}
										/>
										<span className="flex min-w-0 flex-1 flex-col gap-1">
											<span>{price.title}</span>
											{price.description && (
												<span className="text-muted-foreground text-sm">
													{price.description}
												</span>
											)}
											<span className="flex flex-wrap justify-between gap-2 text-sm">
												<span className="text-primary">
													{commissionMoney(
														price.amount,
														artist.currency
													)}
												</span>
												<span className="text-muted-foreground font-mono text-[0.625rem]">
													{t('days', {
														min: price.days_min,
														max: price.days_max,
													})}
												</span>
											</span>
										</span>
									</div>
								)
							})}
						</fieldset>
						<div className="flex justify-between border-t border-white/6 pt-3 text-[0.75rem]">
							<span>{t('total')}</span>
							<span className="text-primary">
								{commissionMoney(total, artist.currency)}
							</span>
						</div>
						{items.length > 0 && (
							<p className="text-muted-foreground font-mono text-[0.625rem]">
								{t('estimate')}:{' '}
								{t('days', {
									min: items.reduce(
										(s, p) => s + p.days_min,
										0
									),
									max: items.reduce(
										(s, p) => s + p.days_max,
										0
									),
								})}
							</p>
						)}
					</>
				) : (
					<>
						<Field
							label={t('title')}
							onChange={setTitle}
							required
							value={title}
						/>
						<Area
							label={t('brief')}
							maxLength={20000}
							minLength={10}
							onChange={setBrief}
							value={brief}
						/>
						<h3>{t('references')}</h3>
						<FilePicker
							files={files}
							onBusy={setBusy}
							onChange={setFiles}
						/>
						<p className="text-muted-foreground font-mono text-[0.625rem] leading-relaxed">
							{t('privacy')}
						</p>
						<CheckBox
							checked={agree}
							id="order-agree"
							label={t('agree')}
							onCheckedChange={setAgree}
						/>
					</>
				)}
				<Feedback error={mutation.error} />
				{!artist.accepting ? (
					<p>{t('closed')}</p>
				) : user?.id === artist.user_id ? (
					<p>{t('selfOrder')}</p>
				) : !user ? (
					<CLink
						className="text-primary w-fit px-0 underline"
						href={`/auth?returnUrl=${encodeURIComponent(`/artists/${artist.user.username}`)}`}
						variant="none"
					>
						{t('login')}
					</CLink>
				) : !step ? (
					<Button
						disabled={
							!selected.length || selected.length !== items.length
						}
						onClick={() => setStep(1)}
						type="button"
					>
						{t('next')}
					</Button>
				) : (
					<div className="flex flex-wrap gap-2">
						<Button
							disabled={
								!agree ||
								!selected.length ||
								selected.length !== items.length ||
								!title.trim() ||
								brief.trim().length < 10 ||
								busy
							}
							loading={mutation.isPending}
							type="submit"
						>
							{t('sendOrder')}
						</Button>
						<Button
							onClick={() => setStep(0)}
							type="button"
							variant="secondary"
						>
							{t('back')}
						</Button>
					</div>
				)}
			</Card.Root>
		</form>
	)
}
