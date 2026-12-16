import { expect, test } from '@playwright/test'
import { TEST_API_URL } from './test-environment'

const submissionsUrl = `${TEST_API_URL}/submissions`

test.describe('Quiz Result', () => {
	test('should display the correct hero from a saved result link', async ({ page, request }) => {
		// Given
		const response = await request.post(submissionsUrl, {
			data: {
				username: 'Alex',
				answers: Array(7).fill('yoda'),
			},
		})

		const submission = response.ok() ? await response.json() : undefined

		try {
			expect(response.status()).toBe(201)

			// When
			await page.goto(`/?submission=${submission.id}`)

			// Then
			await expect(
				page.getByRole('heading', {
					name: 'Elder Byte',
					level: 1,
				}),
			).toBeVisible()

			await expect(page.getByText('Alex, your dev hero is', { exact: true })).toBeVisible()

			await expect(page.getByText('The Wise Refactor Master', { exact: true })).toBeVisible()
		} finally {
			if (submission?.id) {
				const cleanup = await request.delete(`${submissionsUrl}/${submission.id}`)

				expect(cleanup.status()).toBe(204)
			}
		}
	})

	test('should display an error for an invalid result link', async ({ page }) => {
		// Given
		const invalidId = '00000000-0000-0000-0000-000000000000'

		// When
		const responsePromise = page.waitForResponse(`${submissionsUrl}/${invalidId}`)

		await page.goto(`/?submission=${invalidId}`)

		const response = await responsePromise

		// Then
		expect(response.status()).toBe(404)

		await expect(page.getByText('Result not found', { exact: true })).toBeVisible()

		await expect(
			page.getByText('The shared result link could not be loaded. Try taking the quiz again.'),
		).toBeVisible()

		await expect(page.getByRole('button', { name: 'Back to start' })).toBeVisible()

		// When
		await page.getByRole('button', { name: 'Back to start' }).click()

		// Then
		await expect(
			page.getByRole('heading', {
				name: 'Which Dev Hero Are You?',
				level: 1,
			}),
		).toBeVisible()

		await expect(page).toHaveURL('/')
	})
})
