import type { ComponentProps } from 'react'
import { cn } from '@/shared/lib/cn'

export function Card({ className, ...props }: ComponentProps<'div'>) {
	return (
		<div
			className={cn(
				'smooth border-border bg-card text-card-foreground rounded-2xl border px-5 py-4',
				className
			)}
			{...props}
		/>
	)
}

export function CardHeader({
	className,
	...props
}: ComponentProps<'div'>) {
	return (
		<div
			className={cn('flex flex-col gap-1.5 p-4', className)}
			{...props}
		/>
	)
}

export function CardTitle({ className, ...props }: ComponentProps<'h3'>) {
	return (
		<h3
			className={cn(
				'text-card-foreground font-[Unbounded] text-xs font-normal',
				className
			)}
			{...props}
		/>
	)
}

export function CardDescription({
	className,
	...props
}: ComponentProps<'p'>) {
	return (
		<p
			className={cn(
				'text-muted-foreground font-mono text-[0.6875rem] font-light',
				className
			)}
			{...props}
		/>
	)
}

export function CardContent({
	className,
	...props
}: ComponentProps<'div'>) {
	return <div className={cn('pt-4', className)} {...props} />
}

export function CardFooter({
	className,
	...props
}: ComponentProps<'div'>) {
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
