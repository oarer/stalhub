'use client'

import { useQueryClient } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { useRef, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { toast } from '@/components/ui/Toast'
import { adminAwardsService } from '@/services/admin/awards.service'
import type {
	AdminAwardCampaign,
	AdminAwardCategory,
	AdminAwardNomineeInput,
} from '@/types/admin.type'
import type { LocalizedText } from '@/types/awards.type'

interface ImportNominee {
	name: string
	avatarDataUrl: string | null
	socialLinks: { label: string; url: string }[]
	description: LocalizedText | null
	date: string | null
	patchUrl: string | null
}

interface ImportCategory {
	slug: string | null
	title: string | null
	nominees: ImportNominee[]
}

interface Props {
	campaign: AdminAwardCampaign
	categories: AdminAwardCategory[]
}

function asRecord(value: unknown): Record<string, unknown> | null {
	return value && typeof value === 'object' && !Array.isArray(value)
		? (value as Record<string, unknown>)
		: null
}

function localizedText(value: unknown): LocalizedText | null {
	const record = asRecord(value)
	if (!record) return null
	const result: LocalizedText = {}
	for (const locale of ['ru', 'en', 'es', 'fr', 'ko'] as const) {
		const raw = record[locale]
		if (typeof raw === 'string') result[locale] = raw
	}
	return Object.keys(result).length > 0 ? result : null
}

function normalizeSocialLinks(value: unknown): { label: string; url: string }[] {
	if (!Array.isArray(value)) return []
	return value.flatMap((item) => {
		const record = asRecord(item)
		if (!record) return []
		if (typeof record.label !== 'string' || typeof record.url !== 'string')
			return []
		const label = record.label.trim()
		const url = record.url.trim()
		if (!label || !/^https?:\/\//.test(url)) return []
		return [{ label, url }]
	})
}

function normalizeNominee(value: unknown): ImportNominee | null {
	const record = asRecord(value)
	if (!record) return null
	const name = typeof record.name === 'string' ? record.name.trim() : ''
	if (!name) return null
	return {
		name,
		avatarDataUrl:
			typeof record.avatar_data_url === 'string' &&
			record.avatar_data_url.startsWith('data:image/')
				? record.avatar_data_url
				: null,
		socialLinks: normalizeSocialLinks(record.social_links),
		description: localizedText(record.description_i18n),
		date: typeof record.date === 'string' ? record.date : null,
		patchUrl:
			typeof record.patch_url === 'string' ? record.patch_url : null,
	}
}

function normalizeNominees(value: unknown): ImportNominee[] {
	if (!Array.isArray(value)) return []
	return value
		.map((item) => normalizeNominee(item))
		.filter((item): item is ImportNominee => !!item)
}

function normalizeCategory(value: unknown): ImportCategory | null {
	const record = asRecord(value)
	if (!record) return null
	const titleI18n = localizedText(record.title_i18n)
	return {
		slug: typeof record.slug === 'string' ? record.slug.trim() : null,
		title: titleI18n?.ru?.trim() || null,
		nominees: normalizeNominees(record.nominees),
	}
}

function normalizePayload(value: unknown): ImportCategory[] {
	const record = asRecord(value)
	if (!record) return []

	const categories: ImportCategory[] = []
	if (Array.isArray(record.categories)) {
		for (const item of record.categories) {
			const category = normalizeCategory(item)
			if (category) categories.push(category)
		}
	}

	const single = normalizeCategory(record.category)
	if (single) {
		if (single.nominees.length === 0) {
			single.nominees = normalizeNominees(record.nominees)
		}
		categories.push(single)
	}

	if (categories.length === 0 && Array.isArray(record.nominees)) {
		categories.push({
			slug: typeof record.slug === 'string' ? record.slug.trim() : null,
			title: null,
			nominees: normalizeNominees(record.nominees),
		})
	}

	return categories.filter((category) => category.nominees.length > 0)
}

function dataUrlToFile(dataUrl: string, name: string): File {
	const match = /^data:([^;,]+);base64,([\s\S]+)$/.exec(dataUrl)
	if (!match) throw new Error('Invalid data URL')
	const mime = match[1]!
	const binary = atob(match[2]!.replace(/\s/g, ''))
	const bytes = new Uint8Array(binary.length)
	for (let index = 0; index < binary.length; index++) {
		bytes[index] = binary.charCodeAt(index)
	}
	const ext = (mime.split('/')[1] ?? 'png').replace('jpeg', 'jpg')
	const safe =
		name
			.replace(/[^\p{L}\p{N}]+/gu, '-')
			.replace(/^-+|-+$/g, '')
			.slice(0, 60) || 'avatar'
	return new File([bytes], `${safe}.${ext}`, { type: mime })
}

export default function AwardNomineesImport({ campaign, categories }: Props) {
	const t = useTranslations()
	const qc = useQueryClient()
	const inputRef = useRef<HTMLInputElement>(null)
	const [importing, setImporting] = useState(false)
	const [progress, setProgress] = useState<string | null>(null)

	const findCategory = (group: ImportCategory) => {
		const bySlug = group.slug
			? categories.find((category) => category.slug === group.slug)
			: undefined
		if (bySlug) return bySlug
		const title = group.title?.trim().toLocaleLowerCase()
		if (!title) return undefined
		return categories.find(
			(category) =>
				(category.title_i18n.ru ?? '')
					.trim()
					.toLocaleLowerCase() === title
		)
	}

	const run = async (file: File) => {
		setImporting(true)
		try {
			let payload: unknown
			try {
				payload = JSON.parse(await file.text())
			} catch {
				toast.error(t('admin.awards.importJsonError'))
				return
			}

			const groups = normalizePayload(payload)
			if (groups.length === 0) {
				toast.error(t('admin.awards.importJsonEmpty'))
				return
			}

			const total = groups.reduce(
				(sum, group) => sum + group.nominees.length,
				0
			)
			let current = 0
			let created = 0
			let updated = 0
			let skipped = 0
			let failed = 0
			const missing: string[] = []

			for (const group of groups) {
				const category = findCategory(group)
				if (!category) {
					missing.push(group.slug ?? group.title ?? '?')
					skipped += group.nominees.length
					current += group.nominees.length
					continue
				}
				if (
					category.kind === 'clan' ||
					category.kind === 'player' ||
					category.kind === 'weapon'
				) {
					skipped += group.nominees.length
					current += group.nominees.length
					continue
				}

				const existing = await adminAwardsService.listNominees(
					campaign.id,
					category.id
				)
				const existingByName = new Map(
					existing.items.map((nominee) => [
						nominee.name.trim().toLocaleLowerCase(),
						nominee,
					])
				)

				for (const nominee of group.nominees) {
					current++
					setProgress(
						t('admin.awards.importJsonProgress', {
							current,
							total,
						})
					)
					try {
						let avatarUrl: string | null = null
						if (nominee.avatarDataUrl) {
							const avatarFile = dataUrlToFile(
								nominee.avatarDataUrl,
								nominee.name
							)
							const uploaded =
								await adminAwardsService.uploadAvatar(
									avatarFile
								)
							avatarUrl = uploaded.url
						}

						const description =
							nominee.description?.ru?.trim()
								? nominee.description
								: category.kind === 'nominees'
									? { ru: nominee.name }
									: {}

						const input: AdminAwardNomineeInput = {
							name: nominee.name,
							social_links: nominee.socialLinks,
							description_i18n: description,
							status: 'APPROVED',
						}
						if (avatarUrl) input.avatar_url = avatarUrl
						if (category.kind === 'updates') {
							if (nominee.date) input.date = nominee.date
							if (nominee.patchUrl)
								input.patch_url = nominee.patchUrl
						}

						const existingNominee = existingByName.get(
							nominee.name.trim().toLocaleLowerCase()
						)
						if (existingNominee) {
							await adminAwardsService.updateNominee(
								campaign.id,
								category.id,
								existingNominee.id,
								input
							)
							updated++
						} else {
							await adminAwardsService.createNominee(
								campaign.id,
								category.id,
								input
							)
							created++
						}
					} catch {
						failed++
					}
				}
			}

			await qc.invalidateQueries({ queryKey: ['admin', 'awards'] })
			toast.success(
				t('admin.awards.importJsonSuccess', {
					created,
					updated,
					skipped,
					failed,
				})
			)
			if (missing.length > 0) {
				toast.error(
					t('admin.awards.importJsonMissingCategories', {
						slugs: missing.join(', '),
					})
				)
			}
		} finally {
			setImporting(false)
			setProgress(null)
			if (inputRef.current) inputRef.current.value = ''
		}
	}

	return (
		<>
			<input
				accept="application/json,.json"
				className="hidden"
				onChange={(event) => {
					const file = event.target.files?.[0]
					if (file) void run(file)
				}}
				ref={inputRef}
				type="file"
			/>
			<Button
				disabled={importing}
				loading={importing}
				onClick={() => inputRef.current?.click()}
				title={t('admin.awards.importJsonHint')}
				variant="outline"
			>
				{progress ?? t('admin.awards.importJson')}
			</Button>
		</>
	)
}
