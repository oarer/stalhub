import axios, { type AxiosAdapter, AxiosError, type AxiosResponse } from 'axios'

declare module 'axios' {
	interface AxiosRequestConfig {
		skipAuthRefresh?: boolean
		allowAuthRefresh?: boolean
		noServerCache?: boolean
	}
}

export type ApiClientHooks = {
	onBanned?: (reason?: string | null, expireIn?: number | null) => void
	onUnauthorized?: () => void
}

let hooks: ApiClientHooks = {}

export function configureApiClient(next: ApiClientHooks) {
	hooks = { ...hooks, ...next }
}

const isAuthRoute = () =>
	typeof window !== 'undefined' &&
	window.location.pathname.startsWith('/auth')

const isProtectedRoute = () => {
	if (typeof window === 'undefined') return false
	const { pathname } = window.location
	return (
		pathname === '/me' ||
		pathname.startsWith('/me/') ||
		pathname === '/admin' ||
		pathname.startsWith('/admin/')
	)
}

const redirectToAuth = () => {
	if (!isProtectedRoute()) return
	const { pathname, search } = window.location
	const ref = encodeURIComponent(`${pathname}${search}`)
	window.location.assign(`/auth?ref=${ref}`)
}

export const apiClient = axios.create({
	baseURL: process.env.NEXT_PUBLIC_API,
	timeout: 10_000,
	headers: {
		'Content-Type': 'application/json',
	},
	withCredentials: true,
})

const SSR_REVALIDATE_SECS = Number(process.env.SSR_REVALIDATE_SECS ?? 60)

export const serverFetchAdapter: AxiosAdapter = async (config) => {
	const method = (config.method ?? 'get').toLowerCase()
	const url = axios.getUri(config)
	const timeout = config.timeout ?? 0

	let timedOut = false
	const controller = new AbortController()
	const timer =
		timeout > 0
			? setTimeout(() => {
					timedOut = true
					controller.abort()
				}, timeout)
			: null

	try {
		const headers: Record<string, string> = {}
		const fromConfig = (
			config.headers as unknown as {
				toJSON?: () => Record<string, string>
			}
		).toJSON?.()
		for (const [key, value] of Object.entries(fromConfig ?? {})) {
			if (typeof value === 'string') headers[key] = value
		}

		// Forward the incoming request cookies so authenticated SSR requests
		// reach the API as the current user. Responses that depend on cookies
		// must not be cached, otherwise one user's data could be served to another.
		let hasForwardedCookies = false
		if (typeof window === 'undefined') {
			try {
				const { cookies } = await import('next/headers')
				const cookieHeader = (await cookies()).toString()
				if (cookieHeader) {
					headers.cookie = cookieHeader
					hasForwardedCookies = true
				}
			} catch {
				// Outside a request scope (tests, scripts) there are no cookies.
			}
		}

		const init: RequestInit & { next?: { revalidate: number } } = {
			method,
			headers,
			signal: controller.signal,
		}

		if (
			method === 'get' &&
			config.responseType !== 'arraybuffer' &&
			config.responseType !== 'blob'
		) {
			if (config.noServerCache || hasForwardedCookies) {
				init.cache = 'no-store'
			} else {
				init.next = { revalidate: SSR_REVALIDATE_SECS }
			}
		}

		const response = await fetch(url, init)
		const validateStatus =
			config.validateStatus ??
			((status: number) => status >= 200 && status < 300)

		const parseBody = (text: string): unknown => {
			try {
				return JSON.parse(text)
			} catch {
				return text
			}
		}

		const responseHeaders: Record<string, string> = {}
		response.headers.forEach((value, key) => {
			responseHeaders[key] = value
		})

		const createResponse = (data: unknown): AxiosResponse => ({
			data,
			status: response.status,
			statusText: response.statusText,
			headers: responseHeaders,
			config,
			request: response,
		})

		if (response.ok) {
			return createResponse(parseBody(await response.text()))
		} else {
			if (validateStatus(response.status)) {
				return createResponse(parseBody(await response.text()))
			}

			const axiosResponse = createResponse(
				parseBody(await response.text())
			)
			throw new AxiosError(
				`Request failed with status code ${response.status}`,
				String(response.status),
				config,
				axiosResponse.request,
				axiosResponse
			)
		}
	} catch (err) {
		if (err instanceof AxiosError) throw err
		if (timedOut) {
			throw new AxiosError(
				`timeout of ${timeout}ms exceeded`,
				'ECONNABORTED',
				config
			)
		}
		throw new AxiosError(
			err instanceof Error ? err.message : 'Network Error',
			'ERR_NETWORK',
			config
		)
	} finally {
		if (timer) clearTimeout(timer)
	}
}

if (typeof window === 'undefined') {
	apiClient.defaults.adapter = serverFetchAdapter
}

let isRefreshing = false

let failedQueue: Array<{
	resolve: () => void
	reject: (reason?: unknown) => void
}> = []

const processQueue = (error?: unknown) => {
	failedQueue.forEach(({ resolve, reject }) => {
		if (error) {
			reject(error)
		} else {
			resolve()
		}
	})

	failedQueue = []
}

apiClient.interceptors.response.use(
	(response) => response,

	async (error) => {
		const originalRequest = error.config

		if (
			error.response?.status === 403 &&
			error.response?.data?.error === 'Account banned'
		) {
			hooks.onBanned?.(
				error.response?.data?.reason,
				error.response?.data?.expire_in
			)

			return Promise.reject(error)
		}

		if (error.response?.status !== 401) {
			return Promise.reject(error)
		}

		if (originalRequest.url?.includes('/api/v1/auth/refresh')) {
			redirectToAuth()
			return Promise.reject(error)
		}

		if (originalRequest._retry) {
			redirectToAuth()
			return Promise.reject(error)
		}

		if (typeof window === 'undefined') {
			return Promise.reject(error)
		}

		// Some /me probes are intentionally unauthenticated. They must not start
		// refresh: the refresh token is HttpOnly and cannot be checked in JS.
		// Requests from /auth never refresh either, except ones that opt in via
		// allowAuthRefresh (e.g. desktop/issue needs a live session to hand off).
		if (
			originalRequest.skipAuthRefresh ||
			(isAuthRoute() && !originalRequest.allowAuthRefresh)
		) {
			redirectToAuth()
			return Promise.reject(error)
		}

		if (isRefreshing) {
			return new Promise<void>((resolve, reject) => {
				failedQueue.push({
					resolve,
					reject,
				})
			}).then(() => {
				return apiClient(originalRequest)
			})
		}

		originalRequest._retry = true
		isRefreshing = true

		try {
			await apiClient.post('/api/v1/auth/refresh', undefined, {
				skipAuthRefresh: true,
			})
			processQueue()

			return apiClient(originalRequest)
		} catch (refreshError) {
			processQueue(refreshError)

			hooks.onUnauthorized?.()
			redirectToAuth()

			return Promise.reject(refreshError)
		} finally {
			isRefreshing = false
		}
	}
)
