import Link from 'next/link'
import type { ComponentProps, ReactNode } from 'react'
import {
	Card as UiCard,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from '@/components/ui'
import { cn } from '@/shared/lib/cn'

interface CardLinkProps extends ComponentProps<typeof Link> {
	children: ReactNode
}

function CardLink({ className, children, ...props }: CardLinkProps) {
	return (
		<Link
			className={cn(
				'smooth border-border bg-card text-card-foreground block rounded-2xl border',
				className
			)}
			{...props}
		>
			{children}
		</Link>
	)
}

export const Card = {
	Root: UiCard,
	Link: CardLink,
	Header: CardHeader,
	Title: CardTitle,
	Description: CardDescription,
	Content: CardContent,
	Footer: CardFooter,
}
