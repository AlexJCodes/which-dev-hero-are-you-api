import { expect, test } from '@playwright/test'

test.describe('Landing Page', () => {
	test('should display the landing page', async ({ page }) => {
		// Given
		// The application is running

		// When
		await page.goto('/')

		// Then
		await expect(
			page.getByRole('heading', {
				name: 'Which Dev Hero Are You?',
				level: 1,
			}),
		).toBeVisible()

		await expect(page.getByRole('button', { name: 'Start Quiz' })).toBeVisible()

		await expect(page.getByPlaceholder('Anonymous Dev')).toBeVisible()

		await expect(page.getByRole('button', { name: 'Explore Heroes' })).toBeVisible()
	})
})
