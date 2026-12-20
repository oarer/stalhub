import type { Ref, TextareaHTMLAttributes } from 'react'
import { cn } from '@/shared/lib/cn'

export interface TextareaProps
	extends TextareaHTMLAttributes<HTMLTextAreaElement> {
	invalid?: boolean
	ref?: Ref<HTMLTextAreaElement>
}

export function Textarea({ className, invalid, ref, ...props }: TextareaProps) {
	return (
		<textarea
			aria-invalid={invalid || undefined}
			className={cn(
				'smooth bg-card placeholder:text-muted-foreground/60 focus-visible:bg-accent/40 text-foreground w-full min-w-0 resize-y rounded-xl border px-3.5 py-2.5 font-mono text-[0.75rem] font-light tabular-nums focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40',
				invalid
					? 'border-destructive/40 text-destructive focus-visible:border-destructive focus-visible:ring-destructive/20'
					: 'border-input hover:border-ring/60 focus-visible:border-ring focus-visible:ring-ring/40',
				className
			)}
			ref={ref}
			{...props}
		/>
	)
}
