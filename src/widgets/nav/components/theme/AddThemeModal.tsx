'use client'

import { Icon } from '@iconify/react'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Alert } from '@/components/ui'
import { Button } from '@/components/ui'
import { Input } from '@/components/ui'
import { Modal } from '@/components/ui'
import { Tabs } from '@/components/ui'
import { Textarea } from '@/components/ui'
import { useCustomTheme } from '@/hooks/useCustomTheme'

interface AddThemeModalProps {
	onAdded?: () => void
}

export default function AddThemeModal({ onAdded }: AddThemeModalProps) {
	const t = useTranslations()
	const { addTheme, fetchThemeFromUrl, parseThemeFromJson } = useCustomTheme()
	const [mode, setMode] = useState<'url' | 'json'>('url')
	const [urlInput, setUrlInput] = useState('')
	const [jsonInput, setJsonInput] = useState('')
	const [error, setError] = useState<string | null>(null)
	const [loading, setLoading] = useState(false)

	const handleUrlSubmit = async () => {
		if (!urlInput.trim()) return
		setError(null)
		setLoading(true)
		try {
			const theme = await fetchThemeFromUrl(urlInput.trim())
			addTheme(theme)
			setUrlInput('')
			onAdded?.()
		} catch (e) {
			setError(e instanceof Error ? e.message : 'Failed to load theme')
		} finally {
			setLoading(false)
		}
	}

	const handleJsonSubmit = () => {
		if (!jsonInput.trim()) return
		setError(null)
		try {
			const theme = parseThemeFromJson(jsonInput.trim())
			addTheme(theme)
			setJsonInput('')
			onAdded?.()
		} catch (e) {
			setError(e instanceof Error ? e.message : 'Invalid JSON')
		}
	}

	return (
		<Modal.Root>
			<Modal.Trigger
				className="text-muted-foreground hover:border-primary/60 hover:bg-primary/5 hover:text-foreground border-border/80 bg-foreground/2 flex h-full min-h-36 w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed px-3 py-6 text-[0.6875rem]"
				variant="ghost"
			>
				<Icon className="text-xl" icon="lucide:plus" />
				<span>{t('themes.add')}</span>
			</Modal.Trigger>

			<Modal.Content fullScreen={false}>
				<Modal.Header>
					<Modal.Title>{t('themes.addCustom')}</Modal.Title>
				</Modal.Header>

				<Modal.Body className="flex flex-col gap-2">
					<Tabs.Root
						className="flex flex-col gap-3"
						onValueChange={(value) =>
							setMode(value as 'url' | 'json')
						}
						value={mode}
					>
						<Tabs.List>
							<Tabs.Trigger value="url">URL</Tabs.Trigger>
							<Tabs.Trigger value="json">JSON</Tabs.Trigger>
						</Tabs.List>

						<Tabs.Content
							className="mt-0 flex flex-col gap-3"
							value="url"
						>
							<Input
								onChange={(e) => setUrlInput(e.target.value)}
								placeholder="https://tweakcn.com/r/themes/catppuccin.json"
								type="url"
								value={urlInput}
							/>
							<Button
								className="w-full"
								disabled={loading || !urlInput.trim()}
								onClick={handleUrlSubmit}
							>
								{loading ? '...' : t('themes.load')}
							</Button>
						</Tabs.Content>

						<Tabs.Content
							className="mt-0 flex flex-col gap-3"
							value="json"
						>
							<Textarea
								className="border-primary text-foreground min-h-40 w-full resize-none"
								onChange={(e) => setJsonInput(e.target.value)}
								placeholder='{"name":"my-theme","cssVars":{"light":{...},"dark":{...}}}'
								value={jsonInput}
							/>
							<Button
								className="w-full"
								disabled={!jsonInput.trim()}
								onClick={handleJsonSubmit}
							>
								{t('themes.import')}
							</Button>
						</Tabs.Content>
					</Tabs.Root>

					{error && (
						<p className="text-destructive mt-2 text-sm">{error}</p>
					)}

					<Alert.Root>
						<Alert.Description>
							{t.rich('themes.hint', {
								domain: (chunks) => (
									<Link
										className="text-primary"
										href="https://tweakcn.com"
										rel="noopener noreferrer"
										target="_blank"
									>
										{chunks}
									</Link>
								),
							})}
						</Alert.Description>
					</Alert.Root>
				</Modal.Body>
			</Modal.Content>
		</Modal.Root>
	)
}
