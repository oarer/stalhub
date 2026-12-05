'use client'

import { Icon } from '@iconify/react'
import { useMutation } from '@tanstack/react-query'
import axios from 'axios'
import type { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { mtsExtended } from '@/app/fonts'
import { Button } from '@/components/ui/Button'
import { CheckBox } from '@/components/ui/CheckBox'
import { Divider } from '@/components/ui/Divider'
import Input from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { toast } from '@/components/ui/Toast'
import { BUILD_TAGS } from '@/constants/builds.const'
import type { SavedBuild } from '@/entities/build'
import { buildApiService } from '@/entities/build-api'
import { getQueryClient } from '@/providers/QueryProvider'
import BuildPriceModal from '../../components/BuildPriceModal'
import BuildSelector from '../../components/BuildSelector'
import Settings from '../../components/Settings'
import { SicknessSelector } from '../../model/components/stats/SicknessSelector'
import { CompareBuildSelector } from './CompareBuildSelector'

type BuildLiteHeaderProps = {
	compareBuildId: string | null
	currentBuild: SavedBuild | undefined
	currentBuildId: string | null
	onCompareSelect: (buildId: string | null) => void
	onRename: (buildId: string, name: string) => void
	onExport: (name: string) => Promise<string | null>
	onSavePng: () => void
	onReset: () => void
	onUpdateBuild: (
		id: string,
		data: Partial<Pick<SavedBuild, 'name' | 'apiBuildId' | 'tags'>>
	) => void
	savedBuilds: SavedBuild[]
	savingPng: boolean
	t: ReturnType<typeof useTranslations>
}

export function BuildLiteHeader({
	compareBuildId,
	currentBuild,
	currentBuildId,
	onCompareSelect,
	onRename,
	onExport,
	onSavePng,
	onReset,
	onUpdateBuild,
	savedBuilds,
	savingPng,
	t,
}: BuildLiteHeaderProps) {
	const [showRenameModal, setShowRenameModal] = useState(false)
	const [buildName, setBuildName] = useState('')
	const [selectedTags, setSelectedTags] = useState<string[]>(
		currentBuild?.tags ?? []
	)
	const queryClient = getQueryClient()

	const isPublished = Boolean(currentBuild?.apiBuildId)

	useEffect(() => {
		setSelectedTags(currentBuild?.tags ?? [])
	}, [currentBuild?.tags])

	const handleToggleTag = (tag: string) => {
		setSelectedTags((prev) => {
			const next = prev.includes(tag)
				? prev.filter((t) => t !== tag)
				: [...prev, tag]
			if (currentBuildId) {
				onUpdateBuild(currentBuildId, { tags: next })
			}
			return next
		})
	}

	const publishMutation = useMutation({
		mutationFn: () => {
			if (!currentBuild) throw new Error('No build')
			return buildApiService.create({
				title: currentBuild.name || 'Build',
				data: currentBuild.build,
				tags: selectedTags,
			})
		},
		onSuccess: (result) => {
			if (currentBuildId && result.id) {
				onUpdateBuild(currentBuildId, { apiBuildId: result.id })
			}
			toast.success(t('build.toast_published'))
			queryClient.invalidateQueries({ queryKey: ['builds'] })
		},
		onError: () => toast.error(t('build.toast_publish_error')),
	})

	const updateMutation = useMutation({
		mutationFn: async () => {
			if (!currentBuild) throw new Error('No build')
			const payload = {
				title: currentBuild.name,
				data: currentBuild.build,
				tags: selectedTags,
			}

			if (currentBuild.apiBuildId) {
				try {
					const updated = await buildApiService.update(
						currentBuild.apiBuildId,
						payload
					)
					return { build: updated, recreated: false }
				} catch (error) {
					const isMissing =
						axios.isAxiosError(error) &&
						error.response?.status === 404
					if (!isMissing) throw error
				}
			}

			const created = await buildApiService.create(payload)
			return { build: created, recreated: true }
		},
		onSuccess: (result) => {
			if (currentBuildId && result.recreated && result.build.id) {
				onUpdateBuild(currentBuildId, { apiBuildId: result.build.id })
			}
			toast.success(
				result.recreated
					? t('build.toast_published')
					: t('buildsLite.updated')
			)
			queryClient.invalidateQueries({ queryKey: ['builds'] })
		},
		onError: () => toast.error(t('buildsLite.updateError')),
	})

	const handleRename = () => {
		if (!buildName.trim() || !currentBuildId) return

		onRename(currentBuildId, buildName.trim())
		setBuildName('')
		setShowRenameModal(false)
	}

	const handleCopyLink = () => {
		if (!currentBuild?.apiBuildId) return
		const url = `${window.location.origin}/calcs/builds/lite?build=${currentBuild.apiBuildId}`
		navigator.clipboard.writeText(url)
		toast.success(t('buildsLite.linkCopied'))
	}

	const handleCopyShare = async () => {
		const name = currentBuild?.name || t('build.new_build')
		const encoded = await onExport(name)
		if (!encoded) return

		const url = `${window.location.origin}/calcs/builds/lite?share=${encodeURIComponent(encoded)}`
		navigator.clipboard.writeText(url)
		toast.success(t('buildsLite.linkCopied'))
	}

	return (
		<div className="flex flex-col gap-4">
			<div className="flex items-center gap-2">
				<div className="bg-primary w-1 shrink-0 self-stretch" />
				<h1
					className={`${mtsExtended.className} text-primary text-[28px] leading-none font-semibold`}
				>
					{currentBuild ? currentBuild.name : t('build.new_build')}
				</h1>
			</div>
			<div
				className="flex flex-wrap items-center gap-2"
				data-png-exclude="true"
			>
				<BuildSelector />
				<div className="flex w-full justify-between gap-2 sm:justify-start">
					{currentBuild && (
						<Modal.Root
							onOpenChange={(open) => {
								setShowRenameModal(open)
								if (open) setBuildName(currentBuild.name)
							}}
							open={showRenameModal}
						>
							<Modal.Trigger asChild className="flex gap-2">
								<Button
									className="flex gap-2 rounded-lg p-2.5"
									variant="secondary"
								>
									<Icon
										className="text-xl"
										icon="lucide:pencil"
									/>
								</Button>
							</Modal.Trigger>
							<Modal.Content fullScreen={false}>
								<Modal.Header>
									<Modal.Title>
										{t('build.rename')}
									</Modal.Title>
								</Modal.Header>
								<Modal.Body>
									<Input
										label="build.build_name"
										onChange={(e) =>
											setBuildName(e.target.value)
										}
										value={buildName}
									/>
								</Modal.Body>
								<Modal.Footer>
									<Modal.Close>
										{t('build.cancel')}
									</Modal.Close>
									<Modal.Action
										disabled={!buildName.trim()}
										onClick={handleRename}
									>
										{t('build.save')}
									</Modal.Action>
								</Modal.Footer>
							</Modal.Content>
						</Modal.Root>
					)}

					{currentBuild && (
						<Modal.Root>
							<Modal.Trigger asChild>
								<Button
									className="flex gap-2 rounded-lg p-2.5"
									variant="secondary"
								>
									<Icon
										className="text-xl"
										icon="lucide:share"
									/>
								</Button>
							</Modal.Trigger>
							<Modal.Content fullScreen={false}>
								<Modal.Header>
									<Modal.Title className="flex items-center gap-2">
										<Icon icon="lucide:link" />
										{t('buildsLite.shareTitle')}
									</Modal.Title>
								</Modal.Header>
								<Modal.Body>
									<div className="flex flex-col gap-2">
										{isPublished && (
											<Button
												className="flex w-full items-center gap-2"
												onClick={handleCopyLink}
												variant="secondary"
											>
												<Icon icon="lucide:link" />
												{t('buildsLite.copyPublicLink')}
											</Button>
										)}
										<Button
											className="flex w-full items-center gap-2 font-normal"
											onClick={handleCopyShare}
											variant="secondary"
										>
											<Icon icon="lucide:copy" />
											{t('buildsLite.copyBuildCode')}
										</Button>
										{isPublished ? (
											<Button
												className="flex w-full items-center gap-2 font-normal"
												loading={
													updateMutation.isPending
												}
												onClick={() =>
													updateMutation.mutate()
												}
												variant="primary"
											>
												<Icon icon="lucide:refresh-cw" />
												{t('buildsLite.updateServer')}
											</Button>
										) : (
											<Button
												className="flex w-full items-center gap-2"
												loading={
													publishMutation.isPending
												}
												onClick={() =>
													publishMutation.mutate()
												}
												variant="primary"
											>
												<Icon icon="lucide:upload" />
												{t('buildsLite.publish')}
											</Button>
										)}
									</div>
									<Divider className="my-1" />
									<div className="flex flex-col gap-2">
										<p className="text-foreground text-sm font-medium">
											{t('buildsLite.tagsLabel')}
										</p>
										<div className="flex flex-wrap gap-2">
											{BUILD_TAGS.map((tag) => (
												<CheckBox
													checked={selectedTags.includes(
														tag
													)}
													key={tag}
													label={t(
														`builds.tags.${tag}`
													)}
													onCheckedChange={() =>
														handleToggleTag(tag)
													}
												/>
											))}
										</div>
									</div>
								</Modal.Body>
							</Modal.Content>
						</Modal.Root>
					)}
					<BuildPriceModal />
					<Button
						className="flex gap-2 rounded-lg p-2.5"
						loading={savingPng}
						onClick={onSavePng}
						variant="secondary"
					>
						<Icon className="text-xl" icon="lucide:image-down" />
					</Button>
					<Modal.Root>
						<Modal.Trigger className="p-2.5" variant="secondary">
							<Icon className="text-xl" icon="lucide:settings" />
						</Modal.Trigger>
						<Modal.Content className="max-w-md" fullScreen={false}>
							<Modal.Header className="py-2 pt-6">
								<Modal.Title className="flex items-center gap-2">
									<Icon icon="lucide:settings" />
									{t('modals.builds.settings.title')}
								</Modal.Title>
							</Modal.Header>

							<Modal.Body className="py-2 pb-6">
								<Settings />
							</Modal.Body>
						</Modal.Content>
					</Modal.Root>
					<Button
						className="flex gap-2 rounded-lg p-2.5 ring-transparent"
						onClick={onReset}
						variant="danger"
					>
						<Icon className="text-xl" icon="lucide:rotate-ccw" />
					</Button>
					<div className="hidden sm:block">
						<CompareBuildSelector
							compareBuildId={compareBuildId}
							currentBuildId={currentBuildId}
							onSelect={onCompareSelect}
							savedBuilds={savedBuilds}
						/>
					</div>
					<SicknessSelector />
				</div>
			</div>
			<div className="block sm:hidden">
				<CompareBuildSelector
					compareBuildId={compareBuildId}
					currentBuildId={currentBuildId}
					onSelect={onCompareSelect}
					savedBuilds={savedBuilds}
				/>
			</div>
		</div>
	)
}
