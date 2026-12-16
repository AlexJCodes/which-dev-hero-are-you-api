import { expect, test } from '@playwright/test'

test.describe('Explore Heroes', () => {
	test('should display all six heroes and return to the landing page', async ({ page }) => {
		// Given
		await page.goto('/')

		const heroes = [
			'The Promptsmith',
			'Glitch Riot',
			'Elder Byte',
			'The Night Architect',
			'Orbit Junior',
			'The Code Empress',
		]

		// When
		await page.getByRole('button', { name: 'Explore Heroes' }).click()

		// Then
		await expect(page.getByRole('heading', { name: 'The Dev Hero Roster', level: 1 })).toBeVisible()

		await expect(page.getByRole('article')).toHaveCount(6)

		for (const hero of heroes) {
			await expect(page.getByRole('heading', { name: hero, level: 2 })).toBeVisible()
		}

		// When
		await page.getByRole('button', { name: 'Back' }).click()

		// Then
		await expect(
			page.getByRole('heading', {
				name: 'Which Dev Hero Are You?',
				level: 1,
			}),
		).toBeVisible()
	})
})
