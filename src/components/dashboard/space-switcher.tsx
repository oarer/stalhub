'use client'

import { Icon } from '@iconify/react'
import {
	Dropdown,
	DropdownContent,
	DropdownItem,
	DropdownLabel,
	DropdownSeparator,
	DropdownTrigger,
	Tooltip,
	useDropdown,
} from '@/components/ui'
import { cn } from '@/shared/lib/cn'
import type { Space, SpacesState } from './types'

function SpaceRow({
	space,
	selected,
	canDelete,
	onSelect,
	onEdit,
	onDelete,
}: {
	space: Space
	selected: boolean
	canDelete: boolean
	onSelect: () => void
	onEdit: () => void
	onDelete: () => void
}) {
	const { setOpen } = useDropdown()

	const actionClassName =
		'smooth text-muted-foreground hover:bg-background/70 hover:text-accent-foreground focus-visible:bg-background/70 focus-visible:text-accent-foreground flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md focus-visible:outline-none disabled:pointer-events-none disabled:opacity-30'

	return (
		<div className="group relative flex items-center">
			<DropdownItem
				aria-current={selected ? 'true' : undefined}
				className={cn(
					'w-full pr-16',
					selected && 'bg-accent text-accent-foreground'
				)}
				icon={<Icon icon="lucide:layers" />}
				onClick={onSelect}
			>
				{space.name}
			</DropdownItem>
			<div
				className={cn(
					'absolute inset-y-0 right-1 flex items-center gap-0.5 transition-opacity',
					selected
						? 'pointer-events-auto opacity-100'
						: 'pointer-events-none opacity-0 group-focus-within:pointer-events-auto group-focus-within:opacity-100 group-hover:pointer-events-auto group-hover:opacity-100'
				)}
			>
				<button
					aria-label={`Редактировать пространство ${space.name}`}
					className={actionClassName}
					onClick={() => {
						setOpen(false)
						onEdit()
					}}
					title="Редактировать"
					type="button"
				>
					<Icon className="size-3.5" icon="lucide:pencil" />
				</button>
				<button
					aria-label={`Удалить пространство ${space.name}`}
					className={cn(
						actionClassName,
						'hover:bg-destructive/10 hover:text-destructive'
					)}
					disabled={!canDelete}
					onClick={() => {
						setOpen(false)
						onDelete()
					}}
					title="Удалить"
					type="button"
				>
					<Icon className="size-3.5" icon="lucide:trash-2" />
				</button>
			</div>
		</div>
	)
}

export function SpaceSwitcher({
	spacesState,
	onActiveChange,
	onCreate,
	onEdit,
	onDelete,
	compact = false,
	iconOnly = false,
	side = 'bottom',
	tooltipPosition = 'right',
	align = 'start',
}: {
	spacesState: SpacesState
	onActiveChange: (id: string) => void
	onCreate: () => void
	onEdit?: (id: string) => void
	onDelete?: (id: string) => void
	compact?: boolean
	iconOnly?: boolean
	side?: 'top' | 'bottom'
	tooltipPosition?: 'left' | 'right'
	align?: 'start' | 'end'
}) {
	const activeSpace =
		spacesState.spaces.find((space) => space.id === spacesState.activeId) ??
		spacesState.spaces[0]

	const trigger = (
		<DropdownTrigger
			aria-label={`Пространство: ${activeSpace.name}`}
			className={
				iconOnly
					? 'border-secondary bg-secondary/40 hover:border-primary/40 hover:bg-accent/40 smooth flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border'
					: compact
						? 'border-border bg-card/60 hover:border-primary/40 hover:bg-accent/40 h-10 w-full rounded-xl border px-3 text-left'
						: 'border-secondary bg-secondary/40 min-h-11 w-full rounded-2xl border px-3 py-2.5 text-left hover:border-white/20 hover:bg-white/5 lg:min-h-0'
			}
		>
			<Icon className="size-4 shrink-0" icon="lucide:layers" />
			{iconOnly ? null : compact ? (
				<span className="min-w-0 flex-1 truncate font-mono text-[0.6875rem] tracking-wide">
					{activeSpace.name}
				</span>
			) : (
				<div className="flex min-w-0 flex-1 flex-col gap-0.5">
					<span className="text-muted-foreground text-[0.5rem] font-semibold tracking-widest uppercase">
						Пространство
					</span>
					<span className="truncate font-mono text-[0.6875rem] tracking-widest">
						{activeSpace.name}
					</span>
				</div>
			)}
			{iconOnly ? null : (
				<Icon
					className="text-muted-foreground shrink-0"
					icon="lucide:chevrons-up-down"
				/>
			)}
		</DropdownTrigger>
	)

	const canDelete = spacesState.spaces.length > 1

	return (
		<Dropdown.Root
			className={cn('w-full', iconOnly && 'flex justify-center')}
		>
			{iconOnly ? (
				<Tooltip.Root delay={150} position={tooltipPosition}>
					<Tooltip.Trigger asChild>{trigger}</Tooltip.Trigger>
					<Tooltip.Content>
						Пространство: {activeSpace.name}
					</Tooltip.Content>
				</Tooltip.Root>
			) : (
				trigger
			)}
			<DropdownContent
				align={align}
				className={iconOnly ? 'w-56' : 'w-(--dropdown-anchor-width)'}
				side={side}
			>
				<DropdownLabel>Пространства</DropdownLabel>
				{spacesState.spaces.map((space) => (
					<SpaceRow
						canDelete={canDelete}
						key={space.id}
						onDelete={() => onDelete?.(space.id)}
						onEdit={() => onEdit?.(space.id)}
						onSelect={() => onActiveChange(space.id)}
						selected={space.id === activeSpace.id}
						space={space}
					/>
				))}
				<DropdownSeparator />
				<DropdownItem
					icon={<Icon icon="lucide:plus" />}
					onClick={onCreate}
				>
					Создать пространство
				</DropdownItem>
			</DropdownContent>
		</Dropdown.Root>
	)
}
