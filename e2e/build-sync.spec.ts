import { randomUUID } from 'node:crypto'
import { expect, type Page, test } from '@playwright/test'

// Frontend-only regression: no backend is involved. Auth is mocked per browser
// context (two sessions = two different users), the documented build-sync
// endpoints are served by a stateful in-memory fixture, and CDN listings are
// fulfilled locally so item previews are deterministic.
const origin = process.env.E2E_WEB_ORIGIN ?? 'http://localhost:4310'
const apiURL = process.env.E2E_API_URL ?? 'http://localhost:4311'

const BUILD_KEY = 'build-storage'
const SYNC_KEY = 'build-sync-storage'

const pixel = Buffer.from(
	'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=',
	'base64'
)

const emptyBoost = {
	'item.effects.effect_type.long_time_medicine': null,
	'item.effects.effect_type.mobility': null,
	'item.effects.effect_type.short_time_medicine': null,
	'item.effects.effect_type.protection': null,
	'item.effects.effect_type.healing': null,
	'item.effects.effect_type.accumulation': null,
}

const localBuild = (id: string, name: string) => ({
	id,
	name,
	build: {
		arts: [],
		boost: emptyBoost,
		armor: { id: 'armor-fixture', level: 15 },
		container: null,
		reaction: null,
	},
	defaults: {
		art: { percent: 85, potential: 0 },
		armor: { level: 15 },
		sicknessDisplay: 'new',
	},
	createdAt: 1_700_000_000_000,
	updatedAt: 1_700_000_000_000,
})

function message(key: string, en: string) {
	return {
		type: 'translation',
		key,
		args: {},
		lines: { en, ru: en, es: en, fr: en, ko: en },
	}
}

const listing = {
	armor: {
		'armor-fixture': {
			id: 'armor-fixture',
			category: 'armor',
			name: message('item.e2e.armor', 'E2E Armor'),
			color: 'RANK_MASTER',
			infoBlocks: [],
		},
	},
	containers: {},
	artefact: {
		'artefact-fixture': {
			id: 'artefact-fixture',
			category: 'artefact/e2e',
			name: message('item.e2e.artefact', 'E2E Artifact'),
			color: 'RANK_MASTER',
			infoBlocks: [],
		},
	},
	consumables: {},
}

type SyncRecord = {
	id: string
	name: string
	build: Record<string, unknown>
	defaults: Record<string, unknown>
	createdAt: number
	updatedAt: number
	revision: number
}

type Cloud = {
	records: Map<string, SyncRecord>
	failNextPut?: boolean
	calls: Array<{ method: string; id: string; revision?: number | null }>
}

type Session = {
	user: { id: number; username: string }
	cloud: Cloud
	unknown: string[]
}

async function installSession(page: Page, session: Session) {
	const frontend = new URL(origin)
	const api = new URL(apiURL)

	await page
		.context()
		.addCookies([{ name: 'lang', value: 'en', url: origin }])

	await page.route('**/*', async (route) => {
		const request = route.request()
		const url = new URL(request.url())

		if (url.origin === frontend.origin) {
			if (url.pathname === '/_next/image') {
				return route.fulfill({ contentType: 'image/png', body: pixel })
			}
			return route.continue()
		}

		if (['data:', 'blob:', 'about:'].includes(url.protocol)) {
			return route.continue()
		}

		if (url.origin === api.origin) {
			if (url.pathname === '/api/v1/users/@me') {
				return route.fulfill({ json: session.user })
			}
			if (url.pathname === '/api/v1/users/@me/notifications/unread') {
				return route.fulfill({ json: { count: 0 } })
			}
			if (url.pathname === '/api/v1/build-sync') {
				session.cloud.calls.push({ method: request.method(), id: '' })
				return route.fulfill({
					json: {
						builds: Array.from(session.cloud.records.values()),
					},
				})
			}
			const match = url.pathname.match(/^\/api\/v1\/build-sync\/(.+)$/)
			if (match) {
				const id = match[1]
				const method = request.method()
				if (method === 'PUT') {
					const body = request.postDataJSON() as {
						build: Omit<SyncRecord, 'revision'>
						revision: number | null
					}
					session.cloud.calls.push({
						method,
						id,
						revision: body.revision,
					})
					if (session.cloud.failNextPut) {
						session.cloud.failNextPut = false
						return route.fulfill({
							status: 503,
							json: { error: 'UNAVAILABLE' },
						})
					}
					const existing = session.cloud.records.get(body.build.id)
					if (
						(body.revision === null && existing) ||
						(body.revision !== null &&
							(!existing || existing.revision !== body.revision))
					) {
						return route.fulfill({
							status: 409,
							json: { error: 'BUILD_SYNC_CONFLICT' },
						})
					}
					if (!existing && session.cloud.records.size >= 10) {
						return route.fulfill({
							status: 409,
							json: { error: 'BUILD_SYNC_LIMIT' },
						})
					}
					const saved: SyncRecord = {
						...body.build,
						revision: existing ? existing.revision + 1 : 1,
					}
					session.cloud.records.set(saved.id, saved)
					return route.fulfill({ json: { build: saved } })
				}
				if (method === 'DELETE') {
					const body = request.postDataJSON() as { revision: number }
					session.cloud.calls.push({
						method,
						id,
						revision: body.revision,
					})
					const existing = session.cloud.records.get(id)
					if (!existing) {
						return route.fulfill({ status: 204, body: '' })
					}
					if (existing.revision !== body.revision) {
						return route.fulfill({
							status: 409,
							json: { error: 'BUILD_SYNC_CONFLICT' },
						})
					}
					session.cloud.records.delete(id)
					return route.fulfill({ status: 204, body: '' })
				}
			}
			return route.continue()
		}

		if (url.hostname === 'static.stalhub.dev') {
			const file = url.pathname.split('/').pop()?.replace('.json', '')
			const data = listing[file as keyof typeof listing]
			return route.fulfill({ json: Object.values(data ?? {}) })
		}
		if (url.hostname === 'cdn.stalhub.dev') {
			if (/\.(png|jpg|webp|svg)$/.test(url.pathname)) {
				return route.fulfill({ contentType: 'image/png', body: pixel })
			}
			return route.fulfill({ json: {} })
		}
		if (
			[
				'api.iconify.design',
				'api.simplesvg.com',
				'api.unisvg.com',
			].includes(url.hostname)
		) {
			const prefix =
				url.pathname.split('/').pop()?.replace('.json', '') ?? 'lucide'
			const icons = Object.fromEntries(
				(url.searchParams.get('icons') ?? '')
					.split(',')
					.filter(Boolean)
					.map((name) => [
						name,
						{ body: '<path d="M4 4h16v16H4z"/>' },
					])
			)
			return route.fulfill({
				json: { prefix, icons, width: 24, height: 24 },
			})
		}
		if (
			url.hostname === 'api.github.com' &&
			url.pathname === '/repos/oarer/sc-db/commits'
		) {
			return route.fulfill({
				json: [
					{
						sha: 'e2e-fixture-version',
						commit: { committer: { date: '2026-01-01T00:00:00Z' } },
					},
				],
			})
		}
		if (url.hostname === 'umami.stalhub.dev') {
			return route.fulfill({
				contentType: 'application/javascript',
				body: '',
			})
		}

		session.unknown.push(url.href)
		return route.abort('blockedbyclient')
	})
}

function newSession(id: number, username: string): Session {
	return {
		user: { id, username },
		cloud: { records: new Map(), calls: [] },
		unknown: [],
	}
}

async function seedLocal(page: Page, builds: ReturnType<typeof localBuild>[]) {
	await page.addInitScript(
		({ key, payload }) => {
			if (localStorage.getItem(key)) return
			localStorage.setItem(
				key,
				JSON.stringify({
					state: {
						build: payload[0].build,
						defaults: payload[0].defaults,
						savedBuilds: payload,
						currentBuildId: payload[0].id,
					},
					version: 5,
				})
			)
			localStorage.removeItem('build-sync-storage')
		},
		{ key: BUILD_KEY, payload: builds }
	)
}

async function renameLocal(page: Page, name: string) {
	await page.evaluate(
		({ key, nextName }) => {
			const raw = JSON.parse(localStorage.getItem(key) ?? '{}')
			raw.state.savedBuilds[0].name = nextName
			raw.state.savedBuilds[0].updatedAt += 1
			localStorage.setItem(key, JSON.stringify(raw))
		},
		{ key: BUILD_KEY, nextName: name }
	)
	await page.reload()
}

async function localNames(page: Page): Promise<string[]> {
	return page.evaluate(
		(key) =>
			(
				JSON.parse(localStorage.getItem(key) ?? '{}').state
					?.savedBuilds ?? []
			).map((build: { name: string }) => build.name),
		BUILD_KEY
	)
}

async function openSelector(page: Page) {
	await page.goto('/calcs/builds/lite')
	const dialog = page.getByRole('dialog')
	if (!(await dialog.isVisible().catch(() => false))) {
		await page.locator('[data-build-selector="trigger"]').click()
	}
	await expect(dialog).toBeVisible()
	return dialog
}

function syncAction(page: Page, action: string) {
	return page.locator(`[data-sync-action="${action}"]`)
}

function cloudCount(page: Page) {
	return page.locator('[data-sync-count]')
}

test('modal shows left-aligned rows with item previews and hides all cloud UI from guests', async ({
	page,
}) => {
	const id = randomUUID()
	const session = newSession(1, 'guest')
	session.user = { id: 0, username: '' }
	await installSession(page, session)
	// Guest session: @me is unauthenticated.
	await page.route(`${apiURL}/api/v1/users/@me`, (route) =>
		route.fulfill({ status: 401, json: { message: 'guest' } })
	)
	await seedLocal(page, [localBuild(id, 'Solo build')])

	const dialog = await openSelector(page)
	const row = dialog.locator('[data-build-row="true"]').first()
	await expect(row.getByText('Solo build', { exact: true })).toBeVisible()
	// The armored build resolves its armor icon from the listing fixture.
	await expect(row.locator('img').first()).toBeVisible()
	// Icons precede the name inside the row's left-aligned button.
	const iconBox = await row.locator('img').first().boundingBox()
	const nameBox = await row
		.getByText('Solo build', { exact: true })
		.boundingBox()
	expect(iconBox && nameBox && iconBox.x < nameBox.x).toBe(true)

	await expect(cloudCount(page)).toHaveCount(0)
	await expect(page.locator('[data-sync-action]')).toHaveCount(0)
	await expect(dialog.getByText(/Sign in to sync/)).toBeVisible()
	expect(session.unknown).toEqual([])
})

test('same account on two devices syncs the explicitly selected build and resolves conflicts', async ({
	browser,
}) => {
	test.setTimeout(180_000)
	const cloud: Cloud = { records: new Map(), calls: [] }
	const id = randomUUID()

	const deviceA = await browser.newContext({ baseURL: origin })
	const sessionA = newSession(1, 'owner')
	sessionA.cloud = cloud
	const pageA = await deviceA.newPage()
	await installSession(pageA, sessionA)
	await seedLocal(pageA, [localBuild(id, 'Shared build')])

	let dialog = await openSelector(pageA)
	await expect(cloudCount(pageA)).toHaveAttribute('data-sync-count', '0')
	await syncAction(pageA, 'link').first().click()
	await expect(cloudCount(pageA)).toHaveAttribute('data-sync-count', '1')
	expect(cloud.records.get(id)?.revision).toBe(1)
	await pageA.keyboard.press('Escape')

	// Device B: same account, own storage, same cloud.
	const deviceB = await browser.newContext({ baseURL: origin })
	const sessionB = newSession(1, 'owner')
	sessionB.cloud = cloud
	const pageB = await deviceB.newPage()
	await installSession(pageB, sessionB)
	await seedLocal(pageB, [localBuild(id, 'Shared build')])

	let dialogB = await openSelector(pageB)
	await expect(cloudCount(pageB)).toHaveAttribute('data-sync-count', '1')

	// Device A edits: the linked build is pushed automatically after the idle
	// window, with the stored revision (no explicit action required).
	await renameLocal(pageA, 'Edited on device 1')
	await expect
		.poll(() => cloud.records.get(id)?.name, { timeout: 30_000 })
		.toBe('Edited on device 1')
	expect(cloud.records.get(id)?.revision).toBe(2)
	expect(
		cloud.calls.filter((call) => call.method === 'PUT').at(-1)?.revision
	).toBe(1)

	// Device B had no local edits, so it adopts the cloud revision.
	await pageB.reload()
	await expect
		.poll(() => localNames(pageB), { timeout: 30_000 })
		.toEqual(['Edited on device 1'])

	// Device B moves ahead, then device A edits from a stale revision.
	await renameLocal(pageB, 'Edited on device 2')
	await expect
		.poll(() => cloud.records.get(id)?.name, { timeout: 30_000 })
		.toBe('Edited on device 2')

	await renameLocal(pageA, 'Edited on device 1 again')
	dialog = await openSelector(pageA)
	await expect(syncAction(pageA, 'keep-local')).toBeVisible({
		timeout: 30_000,
	})
	// Nothing was overwritten while the conflict is open; both copies survive.
	expect(cloud.records.get(id)?.name).toBe('Edited on device 2')
	expect(await localNames(pageA)).toEqual(['Edited on device 1 again'])
	await expect(dialog.getByText(/changed elsewhere/)).toBeVisible()

	await syncAction(pageA, 'keep-local').click()
	await expect
		.poll(() => cloud.records.get(id)?.name, { timeout: 30_000 })
		.toBe('Edited on device 1 again')
	expect(cloud.records.get(id)?.revision).toBe(4)
	await pageA.keyboard.press('Escape')

	// Deleted on another device: an untouched copy is simply unlinked and kept.
	cloud.records.delete(id)
	await pageB.reload()
	dialogB = await openSelector(pageB)
	await expect(cloudCount(pageB)).toHaveAttribute('data-sync-count', '0')
	await expect(
		dialogB.getByText('Edited on device 2', { exact: true })
	).toBeVisible()

	expect(sessionA.unknown).toEqual([])
	expect(sessionB.unknown).toEqual([])
	await deviceA.close()
	await deviceB.close()
})

test('a different account never reuses another account links or uploads its builds', async ({
	browser,
}) => {
	const cloud: Cloud = { records: new Map(), calls: [] }
	const id = randomUUID()

	const deviceA = await browser.newContext({ baseURL: origin })
	const sessionA = newSession(1, 'owner')
	sessionA.cloud = cloud
	const pageA = await deviceA.newPage()
	await installSession(pageA, sessionA)
	await seedLocal(pageA, [localBuild(id, 'Owner build')])
	await openSelector(pageA)
	await syncAction(pageA, 'link').first().click()
	await expect(cloudCount(pageA)).toHaveAttribute('data-sync-count', '1')
	await pageA.keyboard.press('Escape')

	// Same browser profile storage is kept, but the account changes: the local
	// build stays, the cloud link must not follow the previous account.
	const deviceB = await browser.newContext({ baseURL: origin })
	const sessionB = newSession(2, 'other')
	const pageB = await deviceB.newPage()
	await installSession(pageB, sessionB)
	await seedLocal(pageB, [localBuild(id, 'Owner build')])
	const sourceStorage = await deviceA.storageState()
	const syncStorage = sourceStorage.origins
		.find((item) => item.origin === origin)
		?.localStorage.find((item) => item.name === SYNC_KEY)?.value
	expect(syncStorage).toBeTruthy()
	await pageB.goto('/calcs/builds/lite')
	await pageB.evaluate(
		({ key, value }) => {
			localStorage.setItem(key, value)
		},
		{ key: SYNC_KEY, value: syncStorage! }
	)
	const dialogB = await openSelector(pageB)
	await expect(cloudCount(pageB)).toHaveAttribute('data-sync-count', '0')
	await expect(
		dialogB.getByText('Owner build', { exact: true })
	).toBeVisible()
	// Nothing is uploaded until this account selects the build itself.
	expect(cloud.calls.filter((call) => call.method === 'PUT')).toHaveLength(1)
	expect(
		sessionB.cloud.calls.filter((call) => call.method === 'PUT')
	).toEqual([])
	expect(await localNames(pageB)).toEqual(['Owner build'])

	await deviceA.close()
	await deviceB.close()
})

test('unsync keeps the local build; a failed call is visible and retryable', async ({
	page,
}) => {
	const session = newSession(1, 'owner')
	const id = randomUUID()
	await installSession(page, session)
	await seedLocal(page, [localBuild(id, 'Retry build')])

	session.cloud.failNextPut = true
	const dialog = await openSelector(page)
	await syncAction(page, 'link').first().click()
	await expect(
		dialog.getByText('Could not sync builds', { exact: true })
	).toBeVisible()
	expect(session.cloud.records.has(id)).toBe(false)

	await dialog.getByRole('button', { name: 'Retry', exact: true }).click()
	await expect(cloudCount(page)).toHaveAttribute('data-sync-count', '0')
	await syncAction(page, 'link').first().click()
	await expect(cloudCount(page)).toHaveAttribute('data-sync-count', '1')
	expect(session.cloud.records.has(id)).toBe(true)

	await syncAction(page, 'unlink').first().click()
	await expect(cloudCount(page)).toHaveAttribute('data-sync-count', '0')
	expect(session.cloud.records.has(id)).toBe(false)
	expect(await localNames(page)).toEqual(['Retry build'])
	expect(session.cloud.calls.some((call) => call.method === 'DELETE')).toBe(
		true
	)
})
