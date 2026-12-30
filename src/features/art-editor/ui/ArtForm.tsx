'use client'

import { Icon } from '@iconify/react'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Alert } from '@/components/app-ui/alert'
import { Button } from '@/components/app-ui/button'
import { Card } from '@/components/app-ui/card'
import Input from '@/components/app-ui/input'
import { PageHeader } from '@/components/app-ui/page-header'
import { Textarea } from '@/components/ui'
import { ArtType } from '@/entities/art'
import { parseTags } from '@/features/article-editor'
import { ArtImagesField } from './components/ArtImagesField'

export interface ArtFormData {
	title: string
	type: ArtType
	image_url: string | null
	image_urls: string[]
	tags: string[]
	description?: string
}

export interface ArtFormInitial {
	title: string
	type: ArtType
	imageUrls: string[]
	tags: string
	description: string
}

const ART_TYPES = [
	{ value: ArtType.DEFAULT, label: 'me.newArt.default' },
	{ value: ArtType.NSFW, label: 'me.newArt.nsfw' },
]

interface ArtFormProps {
	title: string
	initial: ArtFormInitial
	submitIcon: string
	submitLabel: string
	isPending: boolean
	onSubmit: (data: ArtFormData) => void
}

export function ArtForm({
	title,
	initial,
	submitIcon,
	submitLabel,
	isPending,
	onSubmit,
}: ArtFormProps) {
	const router = useRouter()
	const t = useTranslations()

	const [formTitle, setFormTitle] = useState(initial.title)
	const [type, setType] = useState<ArtType>(initial.type)
	const [imageUrls, setImageUrls] = useState<string[]>(initial.imageUrls)
	const [tags, setTags] = useState(initial.tags)
	const [description, setDescription] = useState(initial.description)

	const handleSubmit = () => {
		if (!formTitle.trim()) return
		onSubmit({
			title: formTitle.trim(),
			type,
			image_url: imageUrls[0] ?? null,
			image_urls: imageUrls,
			tags: parseTags(tags),
			description: description.trim() || undefined,
		})
	}

	return (
		<div className="flex min-w-0 flex-col gap-7">
			<PageHeader
				actions={
					<Button
						className="p-2.5"
						onClick={() => router.back()}
						title={t('me.artEdit.back')}
						variant={'ghost'}
					>
						<Icon className="size-5" icon="lucide:arrow-left" />
					</Button>
				}
				crumbs={[
					{ label: t('me.nav.home'), href: '/me' },
					{ label: t('me.nav.arts'), href: '/me/arts' },
					{ label: title },
				]}
				title={title}
			/>

			<div className="grid w-full grid-cols-1 gap-5 md:grid-cols-2">
				<Card.Root className="flex flex-col gap-4 p-5 sm:p-7">
					<div className="flex items-center gap-3">
						<span className="border-border/70 text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-xl border bg-white/2">
							<Icon className="text-base" icon="lucide:info" />
						</span>
						<h2 className="text-[0.8125rem] text-white">
							{t('me.newArt.info')}
						</h2>
					</div>
					<div className="flex flex-col gap-2">
						<div className="flex flex-col gap-2">
							<label
								className="text-foreground text-md"
								htmlFor="art-title"
							>
								{t('me.newArt.name')}
							</label>
							<Input
								autoFocus
								id="art-title"
								label="me.newArt.namePlaceholder"
								onChange={(e) => setFormTitle(e.target.value)}
								value={formTitle}
							/>
						</div>

						<div className="flex flex-col gap-2">
							<span className="text-foreground text-md">
								{t('me.newArt.type')}
							</span>
							<div className="grid grid-cols-2 gap-2">
								{ART_TYPES.map((artType) => (
									<Button
										className="gap-2"
										key={artType.value}
										onClick={() => setType(artType.value)}
										type="button"
										variant={
											type === artType.value
												? 'primary'
												: 'secondary'
										}
									>
										{t(artType.label)}
									</Button>
								))}
							</div>
						</div>

						<div className="flex flex-col gap-2">
							<label
								className="text-foreground text-md"
								htmlFor="art-description"
							>
								{t('me.newArt.description')}
							</label>
							<Textarea
								className="min-h-20 w-full p-2"
								id="art-description"
								onChange={(e) => setDescription(e.target.value)}
								placeholder={t(
									'me.newArt.descriptionPlaceholder'
								)}
								value={description}
							/>
						</div>

						<div className="flex flex-col gap-2">
							<label
								className="text-foreground text-md"
								htmlFor="art-tags"
							>
								{t('me.newArt.tags')}
							</label>
							<Input
								id="art-tags"
								label="me.newArt.tagsPlaceholder"
								onChange={(e) => setTags(e.target.value)}
								value={tags}
							/>
						</div>
					</div>
				</Card.Root>
				<Card.Root className="flex flex-col gap-4 p-5 sm:p-7">
					<div className="flex items-center gap-3">
						<span className="border-border/70 text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-xl border bg-white/2">
							<Icon className="text-base" icon="lucide:image" />
						</span>
						<h2 className="text-[0.8125rem] text-white">
							{t('me.newArt.work')}
						</h2>
					</div>
					<div className="flex flex-col gap-2">
						<Alert.Root variant={'warning'}>
							<Alert.Description>
								{t('me.newArt.warn')}
							</Alert.Description>
						</Alert.Root>
						<label
							className="text-foreground text-md"
							htmlFor="art-image"
						>
							{t('me.newArt.image')}
						</label>
						<ArtImagesField
							onChange={setImageUrls}
							value={imageUrls}
						/>
					</div>
				</Card.Root>
			</div>
			<div className="flex items-center gap-2">
				<Button
					className="gap-2"
					disabled={!formTitle.trim() || isPending}
					loading={isPending}
					onClick={handleSubmit}
				>
					<Icon icon={submitIcon} />
					{submitLabel}
				</Button>
				<Button
					className="gap-2"
					onClick={() => router.push('/me/arts')}
					variant="secondary"
				>
					<Icon icon="lucide:undo-2" />
					{t('me.artEdit.back')}
				</Button>
			</div>
		</div>
	)
}
