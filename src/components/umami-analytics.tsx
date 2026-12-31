'use client'

import { useEffect } from 'react'
import { useConsentStore } from '@/stores/useConsent.store'

const UMAMI_SCRIPT_SRC = 'https://umami.stalhub.dev/script.js'
const UMAMI_WEBSITE_ID = '47f7941c-8d8d-4976-8cf0-690dfe79f522'
const UMAMI_LOAD_TIMEOUT_MS = 10_000

export default function UmamiAnalytics() {
	const consent = useConsentStore((s) => s.consent)

	useEffect(() => {
		if (process.env.NODE_ENV !== 'production') return
		if (consent === 'declined') return
		if (localStorage.getItem('umami.disabled') === '1') return
		if (document.querySelector('script[data-stalhub-umami]')) return

		const script = document.createElement('script')
		script.async = true
		script.defer = true
		script.src = UMAMI_SCRIPT_SRC
		script.dataset.stalhubUmami = ''
		script.dataset.websiteId = UMAMI_WEBSITE_ID
		script.dataset.errors = 'true'
		script.dataset.performance = 'true'
		if (process.env.NEXT_PUBLIC_GIT_COMMIT_SHA) {
			script.dataset.release = process.env.NEXT_PUBLIC_GIT_COMMIT_SHA
		}

		let loaded = false
		const timer = window.setTimeout(() => {
			if (!loaded) script.remove()
		}, UMAMI_LOAD_TIMEOUT_MS)

		script.addEventListener(
			'load',
			() => {
				loaded = true
				window.clearTimeout(timer)
			},
			{ once: true }
		)
		script.addEventListener(
			'error',
			() => {
				window.clearTimeout(timer)
				script.remove()
			},
			{ once: true }
		)

		document.body.appendChild(script)

		return () => {
			window.clearTimeout(timer)
			script.remove()
		}
	}, [consent])

	return null
}
