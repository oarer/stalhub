import {
	Children,
	cloneElement,
	type HTMLAttributes,
	isValidElement,
	type ReactElement,
	type ReactNode,
} from 'react'
import { cn } from './cn'

type SlotProps = HTMLAttributes<HTMLElement> & { children?: ReactNode }

export function Slot({ children, className, ...props }: SlotProps) {
	const child = Children.toArray(children)[0]
	if (!isValidElement(child)) return null

	const childProps = child.props as Record<string, unknown> & {
		className?: string
	}

	return cloneElement(child as ReactElement<Record<string, unknown>>, {
		...childProps,
		...props,
		className: cn(className, childProps.className),
	})
}
