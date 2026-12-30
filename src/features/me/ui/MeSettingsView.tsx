'use client'

import { useSuspenseQuery } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { PageHeader } from '@/components/app-ui/page-header'
import { buildApiQueries } from '@/entities/build-api'
import { itemsQueries } from '@/entities/items'
import { loadoutQueries } from '@/entities/loadout'
import { userQueries } from '@/entities/user'
import {
	AccountSection,
	AvatarSection,
	BannerEditorModal,
	DangerZoneSection,
	DeleteAccountModal,
	LinkedAccountsSection,
	PersonalizationSection,
	ProfileMusicSection,
	RegionSection,
	SessionsSection,
	SocialLinksSection,
	useSettingsMutations,
} from '@/features/me'

import { useVisibleItems } from '@/lib/unoItems'
import { LoadoutEditorModal } from './components/LoadoutEditorModal'

function SettingsCategory({
	title,
	children,
}: {
	title: string
	children: React.ReactNode
}) {
	return (
		<div className="flex flex-col gap-3">
			<h2 className="text-muted-foreground text-[0.6875rem] font-semibold tracking-[0.18em] uppercase">
				{title}
			</h2>
			<div className="smooth border-border/70 bg-card overflow-hidden rounded-3xl border">
				{children}
			</div>
		</div>
	)
}

export default function MeSettingsView() {
	const t = useTranslations()
	const { data: user } = useSuspenseQuery(userQueries.getMe())
	const { data: settings } = useSuspenseQuery(userQueries.getSettings())
	const { data: sessions } = useSuspenseQuery(userQueries.getSessions())
	const { data: loadout } = useSuspenseQuery(loadoutQueries.getOne(user.id))
	const { data: weapons } = useSuspenseQuery(
		itemsQueries.get({ type: 'weapons' })
	)
	const { data: armors } = useSuspenseQuery(
		itemsQueries.get({ type: 'armor' })
	)
	const visibleWeapons = useVisibleItems(weapons)
	const visibleArmors = useVisibleItems(armors)
	const { data: builds } = useSuspenseQuery(
		buildApiQueries.mine({ take: 500 })
	)

	const {
		updateMutation,
		profileMutation,
		bannerMutation,
		regionMutation,
		uploadBannerMutation,
		avatarMutation,
		uploadAvatarMutation,
		deleteAvatarMutation,
		uploadMusicMutation,
		deleteMusicMutation,
		saveLoadoutMutation,
		toggleLoadoutPublicMutation,
		deleteSessionMutation,
		deleteAllSessionsMutation,
		socialLinksMutation,
		linkMutation,
		unlinkMutation,
		deleteAccountMutation,
		syncClansMutation,
	} = useSettingsMutations(loadout)

	const [isDeleteAccountOpen, setIsDeleteAccountOpen] = useState(false)
	const [isLoadoutEditorOpen, setIsLoadoutEditorOpen] = useState(false)
	const [isBannerEditorOpen, setIsBannerEditorOpen] = useState(false)

	const bannerMode = user.customization?.banner_mode ?? 'NONE'
	const bannerType = user.customization?.banner_type ?? 'BACKGROUND'
	const bannerColor = user.customization?.banner_color ?? '#000000'

	return (
		<div className="flex min-w-0 flex-col gap-7">
			<PageHeader
				crumbs={[
					{ label: t('me.nav.home'), href: '/me' },
					{ label: t('me.nav.settings') },
				]}
				title={t('me.nav.settings')}
			/>
			<div className="flex flex-col gap-7">
				<SettingsCategory title={t('me.settings.categoryProfile')}>
					<AccountSection
						isPending={profileMutation.isPending}
						onSaveName={(name) => profileMutation.mutate({ name })}
						onSaveUsername={(username) =>
							profileMutation.mutate({ username })
						}
						user={user}
					/>
					<AvatarSection
						available={settings.avatar?.available}
						current={settings.avatar?.current}
						hasCustomAvatar={Boolean(settings.avatar_image)}
						isRemoving={deleteAvatarMutation.isPending}
						isUploading={uploadAvatarMutation.isPending}
						onRemove={() => deleteAvatarMutation.mutate()}
						onSourceChange={(source) =>
							avatarMutation.mutate(source)
						}
						onUpload={(file) => uploadAvatarMutation.mutate(file)}
						userId={user.id}
						username={user.username}
					/>
					<PersonalizationSection
						loadoutIsPublic={loadout?.is_public ?? false}
						onOpenBannerEditor={() => setIsBannerEditorOpen(true)}
						onOpenLoadoutEditor={() => setIsLoadoutEditorOpen(true)}
						onToggleLoadoutPublic={(checked) =>
							toggleLoadoutPublicMutation.mutate(checked)
						}
						onTogglePublicProfile={() =>
							updateMutation.mutate({
								public_profile: !settings?.public_profile,
							})
						}
						publicProfileChecked={user.settings?.public_profile}
					/>
					<ProfileMusicSection
						isDeletePending={deleteMusicMutation.isPending}
						isUploadPending={uploadMusicMutation.isPending}
						music={user.customization}
						onDeleteFile={() => deleteMusicMutation.mutate()}
						onSave={(music) => updateMutation.mutate(music)}
						onUploadFile={(file) =>
							uploadMusicMutation.mutate(file)
						}
					/>
					<SocialLinksSection
						isPending={socialLinksMutation.isPending}
						links={user.social_links}
						onSave={(links) => socialLinksMutation.mutate(links)}
					/>
				</SettingsCategory>

				<SettingsCategory title={t('me.settings.categoryConnections')}>
					{user.providers.exbo && (
						<RegionSection
							currentRegion={settings.region}
							isPending={regionMutation.isPending}
							onChange={(region) => regionMutation.mutate(region)}
						/>
					)}
					<LinkedAccountsSection
						exbo={user.providers.exbo?.id}
						isClanSyncPending={syncClansMutation.isPending}
						onClanSync={() => syncClansMutation.mutate()}
						onLink={(provider) => linkMutation.mutate(provider)}
						onUnlink={(provider) => unlinkMutation.mutate(provider)}
						providers={user.providers}
					/>
				</SettingsCategory>

				<SettingsCategory title={t('me.settings.categorySecurity')}>
					<SessionsSection
						onDelete={(id) => deleteSessionMutation.mutate(id)}
						onDeleteAll={() => deleteAllSessionsMutation.mutate()}
						sessions={sessions}
					/>
					<DangerZoneSection
						onDeleteClick={() => setIsDeleteAccountOpen(true)}
					/>
				</SettingsCategory>
			</div>

			<BannerEditorModal
				banner={{
					mode: bannerMode,
					type: bannerType,
					color: bannerColor,
				}}
				isUploading={uploadBannerMutation.isPending}
				onColorChange={(color) =>
					bannerMutation.mutate({ banner_color: color })
				}
				onModeChange={(mode) =>
					bannerMutation.mutate({ banner_mode: mode })
				}
				onOpenChange={setIsBannerEditorOpen}
				onTypeChange={(type) =>
					bannerMutation.mutate({ banner_type: type })
				}
				onUpload={(file) => uploadBannerMutation.mutate(file)}
				open={isBannerEditorOpen}
			/>
			<DeleteAccountModal
				onDelete={() => deleteAccountMutation.mutate()}
				onOpenChange={setIsDeleteAccountOpen}
				open={isDeleteAccountOpen}
				username={user.username}
			/>
			<LoadoutEditorModal
				armors={visibleArmors ?? []}
				builds={builds?.data ?? []}
				isPending={saveLoadoutMutation.isPending}
				loadout={loadout}
				onOpenChange={setIsLoadoutEditorOpen}
				onSave={(data) => saveLoadoutMutation.mutate(data)}
				open={isLoadoutEditorOpen}
				weapons={visibleWeapons ?? []}
			/>
		</div>
	)
}
