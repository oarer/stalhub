'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { toast } from '@/components/ui/Toast'
import { resolveImageUrl } from '@/lib/imageUrl'
import { adminAwardsService } from '@/services/admin/awards.service'
import type {
	AdminAwardCampaign,
	AdminAwardCategory,
	AdminAwardNominee,
} from '@/types/admin.type'

interface Props {
	campaign: AdminAwardCampaign
	categories: AdminAwardCategory[]
}

function readAsDataUrl(blob: Blob): Promise<string | null> {
	return new Promise((resolve) => {
		const reader = new FileReader()
		reader.onload = () =>
			resolve(typeof reader.result === 'string' ? reader.result : null)
		reader.onerror = () => resolve(null)
		reader.readAsDataURL(blob)
	})
}

async function toDataUrl(url: string | null): Promise<string | null> {
	if (!url) return null
	try {
		const response = await fetch(resolveImageUrl(url) ?? url)
		if (!response.ok) return null
		const blob = await response.blob()
		if (!blob.type.startsWith('image/')) return null
		return await readAsDataUrl(blob)
	} catch {
		return null
	}
}

export default function AwardNomineesExport({ campaign, categories }: Props) {
	const t = useTranslations()
	const [exporting, setExporting] = useState(false)
	const [progress, setProgress] = useState<string | null>(null)

	const run = async () => {
		const supported = categories.filter(
			(category) =>
				category.kind !== 'clan' &&
				category.kind !== 'player' &&
				category.kind !== 'weapon'
		)
		if (supported.length === 0) {
			toast.error(t('admin.awards.exportJsonEmpty'))
			return
		}

		setExporting(true)
		try {
			const lists = await Promise.all(
				supported.map(async (category) => ({
					category,
					nominees: (
						await adminAwardsService.listNominees(
							campaign.id,
							category.id
						)
					).items,
				}))
			)
			const total = lists.reduce(
				(sum, list) => sum + list.nominees.length,
				0
			)
			if (total === 0) {
				toast.error(t('admin.awards.exportJsonEmpty'))
				return
			}

			let current = 0
			const exported = []
			for (const { category, nominees } of lists) {
				const items = []
				for (const nominee of nominees) {
					current++
					setProgress(
						t('admin.awards.exportJsonProgress', {
							current,
							total,
						})
					)
					items.push(await serializeNominee(nominee))
				}
				exported.push({
					slug: category.slug,
					title_i18n: category.title_i18n,
					nominees: items,
				})
			}

			const payload = JSON.stringify({ categories: exported }, null, 2)
			const blob = new Blob([payload], { type: 'application/json' })
			const url = URL.createObjectURL(blob)
			const link = document.createElement('a')
			link.href = url
			link.download = `awards-${campaign.year}-nominees.json`
			link.click()
			URL.revokeObjectURL(url)
			toast.success(
				t('admin.awards.exportJsonSuccess', { count: total })
			)
		} catch {
			toast.error(t('admin.awards.exportJsonError'))
		} finally {
			setExporting(false)
			setProgress(null)
		}
	}

	return (
		<Button
			disabled={exporting}
			loading={exporting}
			onClick={() => void run()}
			title={t('admin.awards.exportJsonHint')}
			variant="outline"
		>
			{progress ?? t('admin.awards.exportJson')}
		</Button>
	)
}

async function serializeNominee(nominee: AdminAwardNominee) {
	return {
		name: nominee.name,
		avatar_data_url: await toDataUrl(nominee.avatar_url),
		social_links: nominee.social_links,
		description_i18n: nominee.description_i18n,
		date: nominee.date,
		patch_url: nominee.patch_url,
		status: nominee.status,
	}
}
