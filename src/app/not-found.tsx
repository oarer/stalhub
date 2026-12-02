'use client'

import { usePathname } from 'next/navigation'
import { NotFoundView } from '@/features/errors'

export default function NotFound() {
	const path = usePathname()

	return <NotFoundView path={path} />
}
