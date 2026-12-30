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

	const mergedProps: Record<string, unknown> = {
		...childProps,
		...props,
		className: cn(className, childProps.className),
	}

	for (const key of Object.keys(props)) {
		const slotHandler = (props as Record<string, unknown>)[key]
		const childHandler = childProps[key]
		if (
			key.startsWith('on') &&
			typeof slotHandler === 'function' &&
			typeof childHandler === 'function'
		) {
			mergedProps[key] = (...args: unknown[]) => {
				;(childHandler as (...a: unknown[]) => void)(...args)
				;(slotHandler as (...a: unknown[]) => void)(...args)
			}
		}
	}

	return cloneElement(
		child as ReactElement<Record<string, unknown>>,
		mergedProps
	)
}
