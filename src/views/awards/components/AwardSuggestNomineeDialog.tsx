'use client'

import { Icon } from '@iconify/react'
import { AnimatePresence, motion } from 'motion/react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Textarea } from '@/components/ui/Textarea'
import { toast } from '@/components/ui/Toast'
import { useSuggestNomineeMutation } from '@/queries/awards/awards.queries'
import { AwardApiError } from '@/services/awards/awards.service'

type SocialLink = { label: string; url: string }

const MAX_LINKS = 5

export default function AwardSuggestNomineeDialog({
	open,
	onOpenChange,
	categoryId,
}: {
	open: boolean
	onOpenChange: (open: boolean) => void
	categoryId: string
}) {
	const t = useTranslations()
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
					onOpenChange(false)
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
		<Modal.Root onOpenChange={onOpenChange} open={open}>
			<Modal.Content className="max-w-xl" fullScreen={false}>
				<Modal.Header>
					<Modal.Title>
						{t('awards.suggestNominee.title')}
					</Modal.Title>
				</Modal.Header>
				<div className="flex flex-col gap-3">
					<p className="text-muted-foreground text-sm">
						{t('awards.suggestNominee.hint')}
					</p>
					<Input
						label={t('awards.suggestNominee.name')}
						maxLength={100}
						onChange={(e) => setName(e.target.value)}
						value={name}
					/>
					<div className="flex flex-col gap-1 text-sm font-semibold">
						<span>{t('awards.suggestNominee.description')}</span>
						<Textarea
							aria-label={t('awards.suggestNominee.description')}
							maxLength={500}
							onChange={(e) => setDescription(e.target.value)}
							placeholder={t(
								'awards.suggestNominee.descriptionPlaceholder'
							)}
							rows={3}
							value={description}
						/>
					</div>
					<div className="flex flex-col gap-2">
						<div className="flex items-center justify-between gap-2">
							<p className="text-sm font-semibold">
								{t('awards.suggestNominee.links')}
							</p>
							<Button
								disabled={links.length >= MAX_LINKS}
								onClick={addLink}
								size="sm"
								type="button"
								variant="outline"
							>
								<Icon icon="lucide:plus" />
								{t('awards.suggestNominee.addLink')}
							</Button>
						</div>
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
										placeholder="https://"
										value={link.url}
									/>
									<Button
										aria-label={t('ui.delete')}
										onClick={() => removeLink(index)}
										type="button"
										variant="ghost"
									>
										×
									</Button>
								</motion.div>
							))}
						</AnimatePresence>
					</div>
					<Modal.Footer>
						<Modal.Close>
							{t('awards.suggestNominee.cancel')}
						</Modal.Close>
						<Button
							disabled={name.trim().length < 2}
							loading={mutation.isPending}
							onClick={submit}
						>
							{t('awards.suggestNominee.submit')}
						</Button>
					</Modal.Footer>
				</div>
			</Modal.Content>
		</Modal.Root>
	)
}
