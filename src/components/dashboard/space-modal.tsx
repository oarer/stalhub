'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Checkbox, Input, Modal } from '@/components/ui'
import { cn } from '@/shared/lib/cn'
import type { Space, SpaceItem, SpaceItemScope } from './types'

export function SpaceModal({
	open,
	onOpenChange,
	onSave,
	spaceItems,
	space,
	initialSection = 'main',
}: {
	open: boolean
	onOpenChange: (open: boolean) => void
	onSave: (name: string, items: string[], profileItems: string[]) => void
	spaceItems: SpaceItem[]
	space?: Space | null
	initialSection?: SpaceItemScope
}) {
	const [name, setName] = useState('')
	const [items, setItems] = useState<string[]>([])
	const [profileSelection, setProfileSelection] = useState<string[]>([])
	const [section, setSection] = useState<SpaceItemScope>('main')
	const isEditing = Boolean(space)

	const mainItems = useMemo(
		() => spaceItems.filter((item) => item.scope === 'main'),
		[spaceItems]
	)
	const profileItems = useMemo(
		() => spaceItems.filter((item) => item.scope === 'profile'),
		[spaceItems]
	)
	const mainItemsRef = useRef(mainItems)
	mainItemsRef.current = mainItems
	const profileItemsRef = useRef(profileItems)
	profileItemsRef.current = profileItems

	useEffect(() => {
		if (!open) return
		const availableMainIds = new Set(
			mainItemsRef.current.map((item) => item.id)
		)
		const availableProfileIds = new Set(
			profileItemsRef.current.map((item) => item.id)
		)
		setName(space?.name ?? '')
		setItems(
			space
				? space.items.filter((id) => availableMainIds.has(id))
				: mainItemsRef.current[0]
					? [mainItemsRef.current[0].id]
					: []
		)
		setProfileSelection(
			space
				? space.profileItems.filter((id) => availableProfileIds.has(id))
				: []
		)
		setSection(initialSection)
	}, [open, space, initialSection])

	const toggleItem = (id: string) => {
		const setter = section === 'profile' ? setProfileSelection : setItems
		setter((current) =>
			current.includes(id)
				? current.filter((item) => item !== id)
				: [...current, id]
		)
	}

	const submit = () => {
		const trimmed = name.trim()
		if (!trimmed) return
		onSave(trimmed, items, profileSelection)
	}

	const visibleItems = section === 'profile' ? profileItems : mainItems
	const selectedIds = section === 'profile' ? profileSelection : items

	return (
		<Modal.Root onOpenChange={onOpenChange} open={open}>
			<Modal.Content
				className="max-w-md"
				closeOnBackdrop
				fullScreen={false}
			>
				<Modal.Header>
					<Modal.Title>
						{isEditing
							? 'Редактировать пространство'
							: 'Новое пространство'}
					</Modal.Title>
					<Modal.Description>
						{isEditing
							? 'Измените название и пункты пространства.'
							: 'Выберите пункты, которые появятся в пространстве.'}
					</Modal.Description>
				</Modal.Header>
				<Modal.Body>
					<div className="flex flex-col gap-4 pt-2">
						<Input
							label="Название"
							onChange={(event) => setName(event.target.value)}
							placeholder="Например, Работа"
							value={name}
						/>
						<div
							aria-label="Раздел пространства"
							className="border-border/70 bg-background/40 grid grid-cols-2 gap-1 rounded-xl border p-1"
							role="tablist"
						>
							<button
								aria-selected={section === 'main'}
								className={cn(
									'smooth flex cursor-pointer items-center justify-center gap-2 rounded-lg px-3 py-2 text-[0.75rem]',
									section === 'main'
										? 'bg-accent text-white shadow-sm'
										: 'text-muted-foreground hover:text-white'
								)}
								onClick={() => setSection('main')}
								role="tab"
								type="button"
							>
								Основное
								<span className="text-muted-foreground font-mono text-[0.625rem]">
									{items.length}
								</span>
							</button>
							<button
								aria-selected={section === 'profile'}
								className={cn(
									'smooth flex cursor-pointer items-center justify-center gap-2 rounded-lg px-3 py-2 text-[0.75rem]',
									section === 'profile'
										? 'bg-accent text-white shadow-sm'
										: 'text-muted-foreground hover:text-white'
								)}
								onClick={() => setSection('profile')}
								role="tab"
								type="button"
							>
								Профиль
								<span className="text-muted-foreground font-mono text-[0.625rem]">
									{profileSelection.length}
								</span>
							</button>
						</div>
						<div className="flex flex-col gap-2">
							<span className="text-muted-foreground text-[0.5625rem] font-semibold tracking-widest uppercase">
								{section === 'profile'
									? 'Пункты личного кабинета'
									: 'Пункты'}
							</span>
							{section === 'profile' && (
								<p className="text-muted-foreground font-mono text-[0.625rem] leading-relaxed">
									Эти пункты отображаются в сайдбаре, когда вы
									находитесь в личном кабинете.
								</p>
							)}
							<div className="grid max-h-64 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
								{visibleItems.length === 0 ? (
									<p className="text-muted-foreground text-[0.6875rem]">
										Нет доступных пунктов
									</p>
								) : null}
								{visibleItems.map((item) => (
									<Checkbox
										checked={selectedIds.includes(item.id)}
										key={item.id}
										label={item.label}
										onCheckedChange={() =>
											toggleItem(item.id)
										}
									/>
								))}
							</div>
						</div>
					</div>
				</Modal.Body>
				<Modal.Footer>
					<Modal.Close>Отмена</Modal.Close>
					<Modal.Action disabled={!name.trim()} onClick={submit}>
						{isEditing ? 'Сохранить' : 'Создать'}
					</Modal.Action>
				</Modal.Footer>
			</Modal.Content>
		</Modal.Root>
	)
}
