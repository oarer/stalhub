'use client'

import { Icon } from '@iconify/react'
import { AnimatePresence, motion } from 'motion/react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { toast } from '@/components/ui/Toast'
import { useSuggestNomineeMutation } from '@/queries/awards/awards.queries'
import { AwardApiError } from '@/services/awards/awards.service'

type SocialLink = { label: string; url: string }

const MAX_LINKS = 5

export function CategorySuggestNominee({ categoryId }: { categoryId: string }) {
	const t = useTranslations()
	const [open, setOpen] = useState(false)
	const [name, setName] = useState('')
	const [description, setDescription] = useState('')
	const [links, setLinks] = useState<SocialLink[]>([])
	const mutation = useSuggestNomineeMutation()

	const reset = () => {
		setName('')
		setDescription('')
		setLinks([])
	}

	const addLink = () =>
		setLinks((current) =>
			current.length >= MAX_LINKS
				? current
				: [...current, { label: '', url: '' }]
		)

	const updateLink = (index: number, key: keyof SocialLink, value: string) =>
		setLinks((current) =>
			current.map((link, i) =>
				i === index ? { ...link, [key]: value } : link
			)
		)

	const removeLink = (index: number) =>
		setLinks((current) => current.filter((_, i) => i !== index))

	const submit = () => {
		const trimmedName = name.trim()
		if (trimmedName.length < 2) return
		const payloadLinks = links
			.map((link) => ({
				label: link.label.trim(),
				url: link.url.trim(),
			}))
			.filter((link) => link.label || link.url)
		if (
			payloadLinks.some(
				(link) => !link.label || !/^https?:\/\//.test(link.url)
			)
		) {
			toast.error(t('awards.suggestNominee.invalidUrl'))
			return
		}
		mutation.mutate(
			{
				category_id: categoryId,
				name: trimmedName,
				description: description.trim() || undefined,
				social_links: payloadLinks.length ? payloadLinks : undefined,
			},
			{
				onSuccess: () => {
					toast.success(t('awards.suggestNominee.submitted'))
					reset()
				},
				onError: (e) => {
					if (!(e instanceof AwardApiError)) {
						toast.error(t('awards.voteUnavailable'))
						return
					}
					const code = e.payload?.code
					if (e.status === 409)
						toast.error(t('awards.suggestNominee.alreadyExists'))
					else if (e.status === 429) {
						if (e.payload?.cooldown_seconds) {
							toast.error(
								t('awards.suggestNominee.cooldown', {
									seconds: e.payload.cooldown_seconds,
								})
							)
						} else {
							toast.error(t('awards.suggestNominee.tooMany'))
						}
					} else if (e.status === 400)
						toast.error(t('awards.suggestNominee.capExceeded'))
					else if (
						e.status === 422 &&
						code === 'invalid_social_links'
					)
						toast.error(t('awards.suggestNominee.invalidUrl'))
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
			<button
				aria-expanded={open}
				className="flex w-full cursor-pointer items-center justify-between gap-3 text-left"
				onClick={() => setOpen((current) => !current)}
				type="button"
			>
				<div className="flex flex-col gap-1">
					<p className="text-primary text-xs font-semibold tracking-[0.18em] uppercase">
						{t('awards.suggestNominee.title')}
					</p>
					<p className="text-muted-foreground text-xs">
						{t('awards.suggestNominee.hint')}
					</p>
				</div>
				<motion.div
					animate={{ rotate: open ? 180 : 0 }}
					className="text-muted-foreground shrink-0"
					transition={{ duration: 0.3, ease: 'easeInOut' }}
				>
					<Icon className="text-xl" icon="lucide:chevron-down" />
				</motion.div>
			</button>
			<AnimatePresence initial={false}>
				{open && (
					<motion.div
						animate={{ height: 'auto', opacity: 1 }}
						className="overflow-visible"
						exit={{ height: 0, opacity: 0 }}
						initial={{ height: 0, opacity: 0 }}
						transition={{
							height: {
								duration: 0.28,
								ease: [0.04, 0.62, 0.23, 0.98],
							},
							opacity: { duration: 0.2, ease: 'easeInOut' },
						}}
					>
						<div className="flex flex-col gap-2 pt-1">
							<Input
								label={t('awards.suggestNominee.name')}
								maxLength={100}
								onChange={(e) => setName(e.target.value)}
								value={name}
							/>
							<div className="flex flex-col gap-1 text-sm font-semibold">
								<span>
									{t('awards.suggestNominee.description')}
								</span>
								<Textarea
									aria-label={t(
										'awards.suggestNominee.description'
									)}
									maxLength={500}
									onChange={(e) =>
										setDescription(e.target.value)
									}
									placeholder={t(
										'awards.suggestNominee.descriptionPlaceholder'
									)}
									rows={3}
									value={description}
								/>
							</div>
							<div className="flex flex-col gap-2">
								<p className="text-sm font-semibold">
									{t('awards.suggestNominee.links')}
								</p>

								<AnimatePresence initial={false}>
									{links.map((link, index) => (
										<motion.div
											animate={{ opacity: 1, y: 0 }}
											className="flex items-end gap-2"
											exit={{ opacity: 0, y: -4 }}
											initial={{ opacity: 0, y: -4 }}
											key={index}
											layout
										>
											<Input
												containerClass="flex-1"
												label={t(
													'awards.suggestNominee.linkLabel'
												)}
												maxLength={60}
												onChange={(e) =>
													updateLink(
														index,
														'label',
														e.target.value
													)
												}
												value={link.label}
											/>
											<Input
												containerClass="flex-[2]"
												label={t(
													'awards.suggestNominee.linkUrl'
												)}
												onChange={(e) =>
													updateLink(
														index,
														'url',
														e.target.value
													)
												}
												value={link.url}
											/>
											<Button
												aria-label={t('ui.delete')}
												className="p-3"
												onClick={() =>
													removeLink(index)
												}
												type="button"
												variant="ghost"
											>
												<Icon
													className="text-xl"
													icon="lucide:x"
												/>
											</Button>
										</motion.div>
									))}
								</AnimatePresence>
							</div>
							<div className="flex items-center justify-end gap-2 pt-1">
								<Button
									className="gap-2"
									disabled={links.length >= MAX_LINKS}
									onClick={addLink}
									type="button"
									variant="secondary"
								>
									<Icon icon="lucide:plus" />
									{t('awards.suggestNominee.addLink')}
								</Button>
								<Button
									disabled={name.trim().length < 2}
									loading={mutation.isPending}
									onClick={submit}
								>
									{t('awards.suggestNominee.submit')}
								</Button>
							</div>
						</div>
					</motion.div>
				)}
			</AnimatePresence>
		</Card.Root>
	)
}
