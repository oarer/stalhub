'use client'

import { Icon } from '@iconify/react'
import { useQuery } from '@tanstack/react-query'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useCallback, useMemo, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Divider } from '@/components/ui/Divider'
import { Modal } from '@/components/ui/Modal'
import { toast } from '@/components/ui/Toast'
import { useBuildSync } from '@/hooks/useBuildSync'
import { CLOUD_BUILD_LIMIT } from '@/lib/buildSync'
import { cn } from '@/lib/cn'
import { getItemIcon } from '@/lib/itemIcon'
import { itemsQueries } from '@/queries/calcs/items.queries'
import type { SyncBuild } from '@/services/build-sync/build-sync.service'
import { type SavedBuild, useBuildStore } from '@/stores/useBuild.store'
import type { Item } from '@/types/item.type'

const MAX_ROW_ICONS = 5

function iconUrl(item: Item) {
	return `https://cdn.stalhub.dev/db${getItemIcon(item)}`
}

function buildItemIds(saved: Pick<SavedBuild, 'build'>): string[] {
	const ids: string[] = []
	if (saved.build.container) ids.push(saved.build.container.id)
	if (saved.build.armor) ids.push(saved.build.armor.id)
	for (const art of saved.build.arts) ids.push(art.item_id)
	return ids
}

function BuildIcons({
	saved,
	itemsById,
}: {
	saved: Pick<SavedBuild, 'build'>
	itemsById: Map<string, Item>
}) {
	const ids = buildItemIds(saved)
	const unique = Array.from(new Set(ids))
	const visible = unique.slice(0, MAX_ROW_ICONS)
	const rest = unique.length - visible.length

	return (
		<div className="flex shrink-0 items-center gap-1">
			{visible.map((id) => {
				const item = itemsById.get(id)
				return (
					<span
						className="bg-muted/60 flex size-7 items-center justify-center rounded-md"
						key={id}
					>
						{item ? (
							<Image
								alt={id}
								className="size-6 object-contain"
								height={24}
								src={iconUrl(item)}
								width={24}
							/>
						) : (
							<Icon
								className="text-muted-foreground size-4"
								icon="lucide:box"
							/>
						)}
					</span>
				)
			})}
			{rest > 0 && (
				<span className="text-muted-foreground font-mono text-xs">
					+{rest}
				</span>
			)}
			{unique.length === 0 && (
				<span className="text-muted-foreground text-xs">
					<Icon className="size-5" icon="lucide:box" />
				</span>
			)}
		</div>
	)
}

type BuildRowProps = {
	name: string
	saved: Pick<SavedBuild, 'build'>
	itemsById: Map<string, Item>
	subtitle?: string
	children: React.ReactNode
	onOpen: () => void
	active?: boolean
}

function BuildRow({
	name,
	saved,
	itemsById,
	subtitle,
	children,
	onOpen,
	active,
}: BuildRowProps) {
	return (
		<div
			className={cn(
				'hover:bg-muted/40 flex w-full items-center gap-3 rounded-lg px-2 py-2 transition-colors',
				active && 'bg-muted/50'
			)}
			data-build-row="true"
		>
			<button
				className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
				onClick={onOpen}
				type="button"
			>
				<BuildIcons itemsById={itemsById} saved={saved} />
				<div className="flex min-w-0 flex-col">
					<p className="truncate text-sm font-medium">{name}</p>
					{subtitle && (
						<p className="text-muted-foreground truncate text-xs">
							{subtitle}
						</p>
					)}
				</div>
			</button>
			<div className="flex shrink-0 items-center gap-1">{children}</div>
		</div>
	)
}

function CloudActions({
	savedId,
	sync,
}: {
	savedId: string
	sync: ReturnType<typeof useBuildSync>
}) {
	const t = useTranslations()
	const [busy, setBusy] = useState(false)
	const conflict = sync.conflicts[savedId]
	const linked = Boolean(sync.links[savedId])
	const pending = sync.isPending(savedId)
	const limitReached = sync.remote.length >= CLOUD_BUILD_LIMIT

	const run = async (action: () => Promise<boolean>) => {
		setBusy(true)
		try {
			await action()
		} finally {
			setBusy(false)
		}
	}

	if (conflict === 'remote') {
		return (
			<>
				<Button
					aria-label={t('buildSync.keepLocal')}
					className="rounded-lg p-1.5"
					data-sync-action="keep-local"
					disabled={busy}
					loading={busy}
					onClick={() => run(() => sync.resolve(savedId, 'local'))}
					title={t('buildSync.keepLocal')}
					type="button"
					variant="ghost"
				>
					<Icon className="size-4" icon="lucide:cloud-upload" />
				</Button>
				<Button
					aria-label={t('buildSync.takeCloud')}
					className="rounded-lg p-1.5"
					data-sync-action="take-cloud"
					disabled={busy}
					onClick={() => run(() => sync.resolve(savedId, 'remote'))}
					title={t('buildSync.takeCloud')}
					type="button"
					variant="ghost"
				>
					<Icon className="size-4" icon="lucide:cloud-download" />
				</Button>
			</>
		)
	}

	if (conflict === 'deleted') {
		return (
			<>
				<Button
					aria-label={t('buildSync.restoreCloud')}
					className="rounded-lg p-1.5"
					data-sync-action="restore"
					disabled={busy}
					loading={busy}
					onClick={() => run(() => sync.resolve(savedId, 'local'))}
					title={t('buildSync.restoreCloud')}
					type="button"
					variant="ghost"
				>
					<Icon className="size-4" icon="lucide:cloud-upload" />
				</Button>
				<Button
					aria-label={t('buildSync.unlinkKeepLocal')}
					className="rounded-lg p-1.5"
					data-sync-action="unlink"
					disabled={busy}
					onClick={() => run(() => sync.resolve(savedId, 'unlink'))}
					title={t('buildSync.unlinkKeepLocal')}
					type="button"
					variant="ghost"
				>
					<Icon className="size-4" icon="lucide:cloud-off" />
				</Button>
			</>
		)
	}

	return (
		<Button
			aria-label={linked ? t('buildSync.cancel') : t('buildSync.enable')}
			aria-pressed={linked}
			className={cn(
				'relative rounded-lg p-1.5',
				linked && 'text-primary'
			)}
			data-sync-action={linked ? 'unlink' : 'link'}
			disabled={busy || (!linked && limitReached)}
			loading={busy}
			onClick={() =>
				run(() =>
					linked ? sync.unlinkBuild(savedId) : sync.linkBuild(savedId)
				)
			}
			title={
				!linked && limitReached
					? t('buildSync.limitReached')
					: linked
						? t('buildSync.cancel')
						: t('buildSync.enable')
			}
			type="button"
			variant="ghost"
		>
			<Icon
				className="size-4"
				icon={
					linked
						? pending
							? 'lucide:cloud'
							: 'lucide:cloud-check'
						: 'lucide:cloud-off'
				}
			/>
			{linked && pending && (
				<span className="bg-warning absolute top-1 right-1 size-1.5 rounded-full" />
			)}
		</Button>
	)
}

export default function BuildSelector() {
	const savedBuilds = useBuildStore((s) => s.savedBuilds)
	const currentBuildId = useBuildStore((s) => s.currentBuildId)
	const build = useBuildStore((s) => s.build)
	const defaults = useBuildStore((s) => s.defaults)
	const loadBuild = useBuildStore((s) => s.loadBuild)
	const deleteBuild = useBuildStore((s) => s.deleteBuild)
	const resetBuild = useBuildStore((s) => s.resetBuild)
	const autoSave = useBuildStore((s) => s.autoSave)

	const t = useTranslations()
	const [open, setOpen] = useState(false)
	const sync = useBuildSync()

	const { data: armorItems } = useQuery({
		...itemsQueries.get({ type: 'armor' }),
		enabled: open,
	})
	const { data: containerItems } = useQuery({
		...itemsQueries.get({ type: 'containers' }),
		enabled: open,
	})
	const { data: artifactItems } = useQuery({
		...itemsQueries.get({ type: 'artefact' }),
		enabled: open,
	})

	const itemsById = useMemo(() => {
		const map = new Map<string, Item>()
		for (const item of [
			...(armorItems ?? []),
			...(containerItems ?? []),
			...(artifactItems ?? []),
		]) {
			map.set(item.id, item)
		}
		return map
	}, [armorItems, artifactItems, containerItems])

	const hasChanges = useMemo(
		() =>
			build.arts.length > 0 ||
			Object.values(build.boost).some((value) => value !== null) ||
			build.armor !== null ||
			build.container !== null ||
			defaults.art.percent !== 85 ||
			defaults.art.potential !== 0 ||
			defaults.armor.level !== 0,
		[build, defaults]
	)

	const startNewBuild = useCallback(() => {
		if (currentBuildId) autoSave()
		resetBuild()
		setOpen(false)
	}, [autoSave, currentBuildId, resetBuild])

	const openBuild = useCallback(
		(id: string) => {
			if (id !== currentBuildId) loadBuild(id)
			setOpen(false)
		},
		[currentBuildId, loadBuild]
	)

	const removeBuild = useCallback(
		async (id: string) => {
			if (sync.isLinked(id)) {
				const unlinked = await sync.unlinkBuild(id)
				if (!unlinked) {
					toast.error(t('buildSync.error'))
					return
				}
			}
			deleteBuild(id)
		},
		[deleteBuild, sync, t]
	)

	const openCloudBuild = useCallback(
		(cloudBuild: SyncBuild) => {
			sync.openCloudBuild(cloudBuild)
			setOpen(false)
		},
		[sync]
	)

	const cloudCount = sync.remote.length
	const broken = sync.status === 'error'
	const retryLabel = t('buildSync.retry')

	return (
		<>
			<Button
				aria-expanded={open}
				aria-haspopup="dialog"
				aria-label={t('build.builds')}
				className={cn(
					'flex items-center gap-2 rounded-lg px-3 py-2',
					open && 'bg-card'
				)}
				data-build-selector="trigger"
				onClick={() => setOpen(true)}
				title={t('build.builds')}
				type="button"
				variant="secondary"
			>
				{' '}
				<Icon className="text-xl" icon="lucide:package" />
				<p className="hidden text-[15px] font-medium sm:block">
					{t('build.builds')}
				</p>
			</Button>

			<Modal.Root onOpenChange={setOpen} open={open}>
				<Modal.Content
					align="top"
					className="max-w-2xl text-left"
					fullScreen={false}
				>
					<Modal.Header>
						<div className="flex flex-col gap-1">
							<Modal.Title className="flex items-center gap-2">
								<Icon icon="lucide:package" />
								{t('build.builds')}
							</Modal.Title>
							{sync.authenticated && (
								<p
									className="text-muted-foreground text-xs"
									data-sync-count={cloudCount}
								>
									{t('buildSync.limit', {
										count: cloudCount,
										limit: CLOUD_BUILD_LIMIT,
									})}
								</p>
							)}
						</div>
					</Modal.Header>

					<Modal.Body className="flex flex-col gap-2">
						{broken && (
							<div className="bg-destructive/10 flex items-center justify-between gap-2 rounded-lg px-2 py-1.5">
								<p className="text-destructive text-xs">
									{t('buildSync.error')}
								</p>
								<Button
									aria-label={retryLabel}
									className="rounded-lg p-1.5"
									onClick={() => sync.refresh()}
									title={retryLabel}
									type="button"
									variant="ghost"
								>
									<Icon
										className="size-4"
										icon="lucide:refresh-cw"
									/>
								</Button>
							</div>
						)}

						{Object.keys(sync.conflicts).length > 0 && (
							<p className="text-warning text-xs">
								{t('buildSync.conflictHint')}
							</p>
						)}

						<div className="flex max-h-[60dvh] flex-col overflow-y-auto">
							{savedBuilds.map((saved) => (
								<BuildRow
									active={saved.id === currentBuildId}
									itemsById={itemsById}
									key={saved.id}
									name={saved.name}
									onOpen={() => openBuild(saved.id)}
									saved={saved}
									subtitle={
										saved.id === currentBuildId
											? t('buildSync.current')
											: undefined
									}
								>
									<Button
										aria-label={t('buildSync.open')}
										className="rounded-lg p-1.5"
										onClick={() => openBuild(saved.id)}
										title={t('buildSync.open')}
										type="button"
										variant="ghost"
									>
										<Icon
											className="size-4"
											icon="lucide:arrow-up-right"
										/>
									</Button>
									{sync.authenticated && (
										<CloudActions
											savedId={saved.id}
											sync={sync}
										/>
									)}
									<Button
										aria-label={t('buildSync.delete')}
										className="rounded-lg p-1.5"
										onClick={() =>
											void removeBuild(saved.id)
										}
										title={t('buildSync.delete')}
										type="button"
										variant="ghost"
									>
										<Icon
											className="size-4"
											icon="lucide:trash-2"
										/>
									</Button>
								</BuildRow>
							))}

							{savedBuilds.length === 0 && (
								<p className="text-muted-foreground px-2 py-3 text-sm">
									{t('buildSync.emptyLocal')}
								</p>
							)}
						</div>

						{sync.authenticated && sync.cloudOnly.length > 0 && (
							<>
								<Divider className="my-0" />
								<p className="text-muted-foreground px-2 text-xs font-medium">
									{t('buildSync.cloudOnly')}
								</p>
								<div className="flex flex-col">
									{sync.cloudOnly.map((cloudBuild) => (
										<BuildRow
											itemsById={itemsById}
											key={cloudBuild.id}
											name={cloudBuild.name}
											onOpen={() =>
												openCloudBuild(cloudBuild)
											}
											saved={cloudBuild}
											subtitle={t(
												'buildSync.cloudOnlyHint'
											)}
										>
											<Button
												aria-label={t(
													'buildSync.download'
												)}
												className="rounded-lg p-1.5"
												onClick={() =>
													openCloudBuild(cloudBuild)
												}
												title={t('buildSync.download')}
												type="button"
												variant="ghost"
											>
												<Icon
													className="size-4"
													icon="lucide:cloud-download"
												/>
											</Button>
										</BuildRow>
									))}
								</div>
							</>
						)}

						{!sync.authenticated && (
							<p className="text-muted-foreground px-2 text-xs">
								{t('buildSync.loginHint')}
							</p>
						)}

						<Modal.Footer className="border-primary/20 justify-start border-t pt-3">
							<Button
								className="flex items-center gap-2 rounded-lg px-3 py-2"
								onClick={startNewBuild}
								type="button"
								variant="secondary"
							>
								<Icon className="text-lg" icon="lucide:plus" />
								{t('build.new_build')}
							</Button>
							{hasChanges && currentBuildId === null && (
								<p className="text-muted-foreground text-xs">
									{t('buildSync.unsavedDraft')}
								</p>
							)}
						</Modal.Footer>
					</Modal.Body>
				</Modal.Content>
			</Modal.Root>
		</>
	)
}
