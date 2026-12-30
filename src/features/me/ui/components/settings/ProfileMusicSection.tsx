'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/app-ui/button'
import Input from '@/components/app-ui/input'
import { SettingsSection } from './SettingsSection'

type MusicDraft = {
	music_url: string
	music_title: string
	music_artist: string
	music_cover: string
}

export function ProfileMusicSection({
	isDeletePending,
	isUploadPending,
	music,
	onDeleteFile,
	onSave,
	onUploadFile,
}: {
	isDeletePending?: boolean
	isUploadPending?: boolean
	music: Partial<Record<keyof MusicDraft, string | null>> | null | undefined
	onDeleteFile?: () => void
	onSave: (data: MusicDraft) => void
	onUploadFile?: (file: File) => void
}) {
	const t = useTranslations()
	const fileInputRef = useRef<HTMLInputElement>(null)
	const [draft, setDraft] = useState<MusicDraft>({
		music_url: music?.music_url ?? '',
		music_title: music?.music_title ?? '',
		music_artist: music?.music_artist ?? '',
		music_cover: music?.music_cover ?? '',
	})

	useEffect(() => {
		setDraft({
			music_url: music?.music_url ?? '',
			music_title: music?.music_title ?? '',
			music_artist: music?.music_artist ?? '',
			music_cover: music?.music_cover ?? '',
		})
	}, [music])

	const saved: MusicDraft = {
		music_url: music?.music_url ?? '',
		music_title: music?.music_title ?? '',
		music_artist: music?.music_artist ?? '',
		music_cover: music?.music_cover ?? '',
	}
	const dirty = JSON.stringify(draft) !== JSON.stringify(saved)
	const setField = (field: keyof MusicDraft, value: string) =>
		setDraft((current) => ({ ...current, [field]: value }))

	const isUploadedFile = Boolean(
		music?.music_url?.startsWith('/uploads/users/music/')
	)

	const handlePickFile = () => fileInputRef.current?.click()

	const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0]
		event.target.value = ''
		if (file && onUploadFile) onUploadFile(file)
	}

	return (
		<SettingsSection
			description={t('me.settings.profileMusicDesc')}
			title={t('me.settings.profileMusic')}
		>
			<div className="flex flex-col gap-5">
				<div className="grid gap-3 md:grid-cols-2">
					<Input
						label="me.settings.musicUrl"
						onChange={(event) =>
							setField('music_url', event.target.value)
						}
						value={draft.music_url}
					/>
					<Input
						label="me.settings.musicTitle"
						onChange={(event) =>
							setField('music_title', event.target.value)
						}
						value={draft.music_title}
					/>
					<Input
						label="me.settings.musicArtist"
						onChange={(event) =>
							setField('music_artist', event.target.value)
						}
						value={draft.music_artist}
					/>
					<Input
						label="me.settings.musicCover"
						onChange={(event) =>
							setField('music_cover', event.target.value)
						}
						value={draft.music_cover}
					/>
				</div>
				{onUploadFile && (
					<div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/6 pt-4">
						<div className="flex min-w-0 items-start gap-3.5">
							<span className="border-border/70 text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-xl border bg-white/2">
								<Icon
									className="text-base"
									icon="lucide:file-audio"
								/>
							</span>
							<div className="flex min-w-0 flex-col gap-1">
								<p className="text-[0.75rem] text-white/90">
									{t('me.settings.musicUploadTitle')}
								</p>
								<p className="text-muted-foreground font-mono text-[0.625rem] leading-relaxed">
									{t('me.settings.musicUploadDesc')}
								</p>
							</div>
						</div>
						<div className="flex shrink-0 items-center gap-2">
							<input
								accept=".mp3,.wav,.ogg,.m4a,.aac,.flac,audio/*"
								className="hidden"
								onChange={handleFileChange}
								ref={fileInputRef}
								type="file"
							/>
							<Button
								className="gap-2"
								loading={isUploadPending}
								onClick={handlePickFile}
								size="sm"
								variant="secondary"
							>
								<Icon
									className="text-base"
									icon="lucide:upload"
								/>
								{t('me.settings.musicUploadButton')}
							</Button>
							{isUploadedFile && onDeleteFile && (
								<Button
									className="gap-2"
									disabled={isUploadPending}
									loading={isDeletePending}
									onClick={onDeleteFile}
									size="sm"
									variant="ghost"
								>
									<Icon
										className="text-destructive text-base"
										icon="lucide:trash-2"
									/>
									{t('me.settings.musicRemoveButton')}
								</Button>
							)}
						</div>
					</div>
				)}
				<div className="flex justify-end">
					<Button
						className="gap-2"
						disabled={!dirty}
						loading={isUploadPending}
						onClick={() => onSave(draft)}
						size="sm"
						variant="secondary"
					>
						<Icon className="text-base" icon="lucide:check" />
						{t('me.settings.musicSave')}
					</Button>
				</div>
			</div>
		</SettingsSection>
	)
}
