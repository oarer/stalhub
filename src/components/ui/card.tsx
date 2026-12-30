import Link from 'next/link'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

type CardTitleTag = 'h1' | 'h2' | 'h3'
type CardTitleProps = ComponentProps<'h3'> & { as?: CardTitleTag }

export function CardTitle({
	as: Tag = 'h3',
	className,
	...props
}: CardTitleProps) {
	const classes = cn('text-card-foreground text-xs font-semibold', className)

	if (Tag === 'h1') return <h1 className={classes} {...props} />
	if (Tag === 'h2') return <h2 className={classes} {...props} />
	return <h3 className={classes} {...props} />
}

type CardDescriptionTag = 'p' | 'div'
type CardDescriptionProps = ComponentProps<'p'> & { as?: CardDescriptionTag }

export function CardDescription({
	as = 'p',
	className,
	...props
}: CardDescriptionProps) {
	const classes = cn(
		'text-muted-foreground font-mono text-[0.6875rem]',
		className
	)

	if (as === 'div') {
		return (
			<div
				className={classes}
				{...(props as unknown as ComponentProps<'div'>)}
			/>
		)
	}
	return <p className={classes} {...props} />
}

export function CardRoot({ className, ...props }: ComponentProps<'div'>) {
	return (
		<div
			className={cn(
				'smooth border-border/70 bg-card text-card-foreground rounded-3xl border px-5 py-4',
				className
			)}
			{...props}
		/>
	)
}

export function CardHeader({ className, ...props }: ComponentProps<'div'>) {
	return (
		<div
			className={cn('flex flex-col gap-1.5 p-4', className)}
			{...props}
		/>
	)
}

export function CardContent({ className, ...props }: ComponentProps<'div'>) {
	return <div className={cn(className)} {...props} />
}

export function CardFooter({ className, ...props }: ComponentProps<'div'>) {
	return (
		<div
			className={cn(
				'border-border/60 flex items-center gap-2 border-t p-4',
				className
			)}
			{...props}
		/>
	)
}

interface CardLinkProps extends ComponentProps<typeof Link> {
	children: ReactNode
}

function CardLink({ className, children, ...props }: CardLinkProps) {
	return (
		<Link
			className={cn(
				'smooth border-border/70 bg-card text-card-foreground block rounded-3xl border',
				className
			)}
			{...props}
		>
			{children}
		</Link>
	)
}

export const Card = {
	Root: CardRoot,
	Link: CardLink,
	Header: CardHeader,
	Title: CardTitle,
	Description: CardDescription,
	Content: CardContent,
	Footer: CardFooter,
}
