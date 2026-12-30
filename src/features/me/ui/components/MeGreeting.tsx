'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'

type GreetingKey = 'morning' | 'afternoon' | 'evening' | 'night'

function getGreetingKey(hour: number): GreetingKey {
	if (hour >= 5 && hour < 12) return 'morning'
	if (hour >= 12 && hour < 18) return 'afternoon'
	if (hour >= 18 && hour < 23) return 'evening'
	return 'night'
}

export default function MeGreeting() {
	const t = useTranslations('me.greeting')
	const [greetingKey, setGreetingKey] = useState<GreetingKey | null>(null)

	useEffect(() => {
		const update = () =>
			setGreetingKey(getGreetingKey(new Date().getHours()))

		update()
		const interval = window.setInterval(update, 60_000)

		return () => window.clearInterval(interval)
	}, [])

	if (!greetingKey) return null

	return <>{t(greetingKey)}, </>
}
