import { expect, test } from './fixtures'

test('guest calculator changes a real computed result and browser navigation returns to public tiers', async ({
	page,
}) => {
	await page.goto('/tierlists')
	await expect(
		page.getByRole('heading', { level: 1, name: 'Tier Lists', exact: true })
	).toBeVisible()
	await page.goto('/calcs/dpi')
	await expect(
		page.getByRole('heading', {
			name: 'Sensitivity calculator',
			exact: true,
		})
	).toBeVisible()
	const result = page
		.getByText('Result', { exact: true })
		.locator('..')
		.locator('p')
	await expect(result).toHaveText('3.333333')
	await page.getByLabel('Sensitivity', { exact: true }).fill('2')
	await page.getByLabel('Sensitivity', { exact: true }).blur()
	await expect(result).toHaveText('6.666667')
	await page.goBack()
	await expect(page).toHaveURL('/tierlists')
	await expect(
		page.getByRole('heading', { level: 1, name: 'Tier Lists', exact: true })
	).toBeVisible()
})

test('readability settings adjust inherited text and heading weights', async ({
	page,
}) => {
	await page.goto('/settings')
	const body = page.locator('body')
	const main = page.getByRole('main')
	const heading = main.getByRole('heading', { level: 1, name: 'Настройки' })
	const toggle = main.getByRole('switch', { name: 'Повышенная читаемость' })

	await expect(main).toHaveCount(1)
	await expect(page.getByRole('contentinfo')).toHaveCount(1)
	await expect(page.locator('main footer')).toHaveCount(0)
	await expect(body).toHaveCSS('font-weight', '300')
	await expect(heading).toHaveCSS('font-weight', '500')
	await toggle.click()
	await expect(body).toHaveCSS('font-weight', '400')
	await expect(heading).toHaveCSS('font-weight', '600')

	await page.reload()
	await expect(toggle).toBeChecked()
	await expect(heading).toHaveCSS('font-weight', '600')
})

test('sessions settings expose a section heading and a focusable field label', async ({
	page,
}) => {
	await page.goto('/calcs/sessions')
	const main = page.getByRole('main')
	await expect(
		main.getByRole('heading', {
			level: 1,
			name: 'Session Battles Calculator',
		})
	).toBeVisible()
	await expect(
		main.getByRole('heading', { level: 2, name: 'Data', exact: true })
	).toBeVisible()

	const hours = main.getByRole('spinbutton', { name: 'Hours per day' })
	await main.getByText('Hours per day', { exact: true }).click()
	await expect(hours).toBeFocused()
	await hours.fill('2')
	await expect(hours).toHaveValue('2')
})
