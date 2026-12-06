'use client'

import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'

const DEFAULT_SVG_PATH = '/svg/dark/'

export default function useSvg(): string {
	const { theme, resolvedTheme } = useTheme()
	const [svgPath, setSvgPath] = useState<string>(DEFAULT_SVG_PATH)

	useEffect(() => {
		const currentTheme = theme === 'system' ? resolvedTheme : theme
		if (currentTheme) {
			setSvgPath(currentTheme === 'light' ? '/svg/light/' : '/svg/dark/')
		}
	}, [theme, resolvedTheme])

	return svgPath
}
