'use client'

import { Icon } from '@iconify/react'
import { useMutation, useSuspenseQuery } from '@tanstack/react-query'
import NextLink from 'next/link'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/app-ui/button'
import Input from '@/components/app-ui/input'
import { Tabs, toast } from '@/components/ui'
import {
	ARTICLE_STATUS_META,
	ArticleStatus,
	ArticleType,
	type ArticleUpdate,
	articleQueries,
	articleService,
	QuestType,
} from '@/entities/article'
import type { EditorTab } from '@/features/article-editor/model/article-editor.const'
import { getQueryClient } from '@/providers/QueryProvider'
import { cn } from '@/shared/lib/cn'
import { ComponentsModal } from './components/article/ComponentsModal'
import { EditorPane } from './components/article/EditorPane'
import { EditorToolbar } from './components/article/EditorToolbar'
import { applyEdit, parseTags } from './components/article/editor-utils'
import { ImageModal } from './components/article/ImageModal'
import { PreviewPane } from './components/article/PreviewPane'
import { TableModal } from './components/article/TableModal'
import { TagsModal } from './components/article/TagsModal'
import {
	QuestArticleFields,
	type QuestFieldsValue,
} from './components/QuestArticleFields'
import { useArticleHotkeys } from './hooks/useArticleHotkeys'
import { useAutosave } from './hooks/useAutosave'
import { useCompiledPreview } from './hooks/useCompiledPreview'
import { useSyncedScroll } from './hooks/useSyncedScroll'

interface ArticleEditorProps {
	articleId: string
}

export default function ArticleEditor({ articleId }: ArticleEditorProps) {
	const router = useRouter()
	const queryClient = getQueryClient()
	const t = useTranslations()
	const textareaRef = useRef<HTMLTextAreaElement>(null)
	const previewRef = useRef<HTMLDivElement>(null)

	const { data: article } = useSuspenseQuery(articleQueries.get(articleId))

	const [title, setTitle] = useState(article.title)
	const [content, setContent] = useState(article.content)
	const [tags, setTags] = useState(article.tags.join(', '))
	const [imageUrl, setImageUrl] = useState(article.image_url ?? '')
	const [quest, setQuest] = useState<QuestFieldsValue>({
		quest_name: article.quest_name ?? '',
		quest_type: article.quest_type ?? QuestType.STORY,
		reward_text: article.reward_text ?? '',
		reward_money:
			article.reward_money == null ? '' : String(article.reward_money),
		faction: article.faction ?? null,
	})
	const [mobileTab, setMobileTab] = useState<EditorTab>('write')
	const [isSaving, setIsSaving] = useState(false)
	const [lastSaved, setLastSaved] = useState<Date | null>(null)
	const [tagsModalOpen, setTagsModalOpen] = useState(false)
	const [componentsModalOpen, setComponentsModalOpen] = useState(false)
	const [tableModalOpen, setTableModalOpen] = useState(false)
	const [imageModalOpen, setImageModalOpen] = useState(false)

	const isDirty =
		title !== article.title ||
		content !== article.content ||
		tags !== article.tags.join(', ') ||
		imageUrl !== (article.image_url ?? '') ||
		quest.quest_name !== (article.quest_name ?? '') ||
		quest.reward_text !== (article.reward_text ?? '') ||
		quest.reward_money !==
			(article.reward_money == null
				? ''
				: String(article.reward_money)) ||
		quest.quest_type !== (article.quest_type ?? QuestType.STORY) ||
		quest.faction !== (article.faction ?? null)

	const updateMutation = useMutation({
		mutationFn: (data: ArticleUpdate) =>
			articleService.update(articleId, data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['article', articleId] })
			queryClient.invalidateQueries({ queryKey: ['articles'] })
			setIsSaving(false)
			setLastSaved(new Date())
		},
		onError: () => {
			setIsSaving(false)
			toast.error(t('me.articleEditor.toastSaveError'))
		},
	})

	const submitMutation = useMutation({
		mutationFn: () => articleService.submit(articleId),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['article', articleId] })
			queryClient.invalidateQueries({ queryKey: ['articles'] })
			toast.success(t('me.articleEditor.toastSubmitted'))
			router.push('/me/articles')
		},
		onError: () => {
			toast.error(t('me.articleEditor.toastSubmitError'))
		},
	})

	const save = useCallback(() => {
		if (isSaving) return
		setIsSaving(true)
		updateMutation.mutate({
			title,
			content,
			tags: parseTags(tags),
			image_url: imageUrl || null,
			...(article.type === ArticleType.QUEST
				? {
						quest_name: quest.quest_name || null,
						quest_type: quest.quest_type,
						reward_text: quest.reward_text || null,
						reward_money:
							quest.reward_money === ''
								? null
								: Number(quest.reward_money),
						faction: quest.faction,
					}
				: {}),
		})
	}, [
		title,
		content,
		tags,
		imageUrl,
		quest,
		article.type,
		isSaving,
		updateMutation,
	])

	const handleSubmit = () => {
		submitMutation.mutate()
	}

	const handleImageUpload = useCallback(
		async (file: File) => {
			return articleService.uploadImage(articleId, file)
		},
		[articleId]
	)

	const handleInsertMarkdown = useCallback((markdown: string) => {
		const ta = textareaRef.current
		if (!ta) return
		const start = ta.selectionStart
		const end = ta.selectionEnd
		const next = ta.value.slice(0, start) + markdown + ta.value.slice(end)
		const newStart = start + markdown.length
		applyEdit(ta, setContent, { next, newStart, newEnd: newStart })
	}, [])

	const handleTagsSave = (newTags: string) => {
		setTags(newTags)
	}

	const { handleEditorScroll, handlePreviewScroll } = useSyncedScroll(
		textareaRef,
		previewRef
	)

	useArticleHotkeys({
		isDirty,
		onSave: save,
		openComponents: () => setComponentsModalOpen(true),
		openTable: () => setTableModalOpen(true),
		setContent,
		textareaRef,
	})

	useAutosave({ isDirty, onSave: save })

	const { compiledSource, compileError } = useCompiledPreview(content)

	useEffect(() => {
		if (mobileTab === 'write') {
			textareaRef.current?.focus()
		}
	}, [mobileTab])

	return (
		<section className="flex min-w-0 flex-col gap-4">
			<header className="flex flex-col gap-3">
				<nav
					aria-label="Breadcrumb"
					className="text-muted-foreground flex items-center gap-2 text-[0.5625rem] font-semibold tracking-[0.18em] uppercase"
				>
					<NextLink className="smooth hover:text-white/70" href="/">
						stalhub
					</NextLink>
					<Icon
						className="text-[0.625rem]"
						icon="lucide:chevron-right"
					/>
					<NextLink className="smooth hover:text-white/70" href="/me">
						{t('me.nav.home')}
					</NextLink>
					<Icon
						className="text-[0.625rem]"
						icon="lucide:chevron-right"
					/>
					<NextLink
						className="smooth hover:text-white/70"
						href="/me/articles"
					>
						{t('me.nav.articles')}
					</NextLink>
					<Icon
						className="text-[0.625rem]"
						icon="lucide:chevron-right"
					/>
					<span className="truncate text-white/70">{title}</span>
				</nav>
				<div className="flex flex-wrap items-center justify-between gap-3">
					<div className="flex min-w-0 flex-1 items-center gap-2">
						<Button
							className="p-2.5"
							onClick={() => router.back()}
							variant={'ghost'}
						>
							<Icon className="size-5" icon="lucide:arrow-left" />
						</Button>
						<Input
							className="flex-1 border-0"
							label="me.articleEditor.title"
							onChange={(e) => setTitle(e.target.value)}
							value={title}
						/>
					</div>

					<div className="flex items-center gap-2">
						<span
							className={cn(
								'hidden rounded-full px-2.5 py-0.5 text-xs sm:inline-block',
								ARTICLE_STATUS_META[article.status].color
							)}
						>
							{t(`articles.status.${article.status}`)}
						</span>

						{isDirty && (
							<span className="text-foreground hidden text-xs sm:inline-block">
								{t('me.articleEditor.notSaved')}
							</span>
						)}

						{lastSaved && !isDirty && (
							<span className="text-foreground hidden text-xs sm:inline-block">
								{t('me.articleEditor.saved')}
							</span>
						)}
					</div>
				</div>
			</header>

			<EditorToolbar
				handleSubmit={handleSubmit}
				isDirty={isDirty}
				isSaving={isSaving}
				isSubmitPending={submitMutation.isPending}
				onImageUpload={handleImageUpload}
				onInsertMarkdown={handleInsertMarkdown}
				save={save}
				setComponentsModalOpen={setComponentsModalOpen}
				setContent={setContent}
				setImageModalOpen={setImageModalOpen}
				setTableModalOpen={setTableModalOpen}
				setTagsModalOpen={setTagsModalOpen}
				showSubmit={article.status === ArticleStatus.PENDING}
				textareaRef={textareaRef}
			/>

			{article.type === ArticleType.QUEST && (
				<QuestArticleFields onChange={setQuest} value={quest} />
			)}

			<div className="border-border/70 border-b md:hidden">
				<Tabs.Root
					className="px-4 py-1.5"
					onValueChange={(v) => setMobileTab(v as EditorTab)}
					value={mobileTab}
				>
					<Tabs.List className="w-full">
						<Tabs.Trigger className="flex-1" value="write">
							{t('me.articleEditor.edit')}
						</Tabs.Trigger>
						<Tabs.Trigger className="flex-1" value="preview">
							{t('me.articleEditor.preview')}
						</Tabs.Trigger>
					</Tabs.List>
				</Tabs.Root>
			</div>

			<div className="flex min-h-90 flex-1 flex-col gap-2 md:flex-row">
				<EditorPane
					mobileTab={mobileTab}
					onChange={setContent}
					onScroll={handleEditorScroll}
					textareaRef={textareaRef}
					value={content}
				/>
				<PreviewPane
					compiledSource={compiledSource}
					compileError={compileError}
					content={content}
					mobileTab={mobileTab}
					onScroll={handlePreviewScroll}
					previewRef={previewRef}
				/>
			</div>

			<TagsModal
				initialTags={tags}
				onOpenChange={setTagsModalOpen}
				onSave={handleTagsSave}
				open={tagsModalOpen}
			/>

			<ComponentsModal
				articleId={articleId}
				onOpenChange={setComponentsModalOpen}
				open={componentsModalOpen}
				setContent={setContent}
				textareaRef={textareaRef}
			/>

			<TableModal
				onOpenChange={setTableModalOpen}
				open={tableModalOpen}
				setContent={setContent}
				textareaRef={textareaRef}
			/>

			<ImageModal
				initialUrl={imageUrl}
				onOpenChange={setImageModalOpen}
				onSave={setImageUrl}
				onUpload={handleImageUpload}
				open={imageModalOpen}
			/>
		</section>
	)
}
