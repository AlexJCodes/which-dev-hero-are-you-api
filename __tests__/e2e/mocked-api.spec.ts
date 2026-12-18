import { expect, test } from '@playwright/test'
import { mockCharacters, mockQuestions } from './fixtures/mock-data'
import { TEST_API_URL } from './test-environment'

const charactersUrl = `${TEST_API_URL}/characters`
const questionsUrl = `${TEST_API_URL}/questions`

const corsHeaders = {
	'access-control-allow-origin': '*',
}

test.describe('Mocked API responses', () => {
	test('should display heroes from a successful API response', async ({ page }) => {
		// Given
		await page.route(charactersUrl, async (route) => {
			await route.fulfill({
				status: 200,
				headers: corsHeaders,
				json: mockCharacters,
			})
		})

		await page.goto('/')

		// When
		await page.getByRole('button', { name: 'Explore Heroes' }).click()

		// Then
		await expect(page.getByRole('heading', { name: 'The Dev Hero Roster' })).toBeVisible()

		await expect(page.getByRole('article')).toHaveCount(2)

		for (const character of mockCharacters) {
			await expect(
				page.getByRole('heading', {
					name: character.name,
					level: 2,
				}),
			).toBeVisible()
		}
	})

	test('should display an error for HTTP 500 and recover after retry', async ({ page }) => {
		// Given
		let requestCount = 0

		await page.route(questionsUrl, async (route) => {
			requestCount++

			if (requestCount === 1) {
				await route.fulfill({
					status: 500,
					headers: corsHeaders,
					json: {
						message: 'Internal server error',
					},
				})

				return
			}

			await route.fulfill({
				status: 200,
				headers: corsHeaders,
				json: mockQuestions,
			})
		})

		await page.goto('/')

		// When
		await page.getByRole('button', { name: 'Start Quiz' }).click()

		// Then
		await expect(page.getByRole('heading', { name: 'Quiz is offline' })).toBeVisible()

		await expect(page.getByText('The questions could not be loaded right now.')).toBeVisible()

		// When
		await page.getByRole('button', { name: 'Try again' }).click()

		// Then
		await expect(page.getByRole('heading', { name: mockQuestions[0].text })).toBeVisible()

		await expect(page.getByRole('heading', { name: 'Quiz is offline' })).not.toBeVisible()

		expect(requestCount).toBe(2)
	})

	test('should display an empty state when no questions exist', async ({ page }) => {
		// Given
		await page.route(questionsUrl, async (route) => {
			await route.fulfill({
				status: 200,
				headers: corsHeaders,
				json: [],
			})
		})

		await page.goto('/')

		// When
		await page.getByRole('button', { name: 'Start Quiz' }).click()

		// Then
		await expect(page.getByRole('heading', { name: 'No questions found' })).toBeVisible()

		await expect(
			page.getByText('The API responded, but there are no quiz questions yet.'),
		).toBeVisible()

		// When
		await page.getByRole('button', { name: 'Back to start' }).click()

		// Then
		await expect(
			page.getByRole('heading', {
				name: 'Which Dev Hero Are You?',
				level: 1,
			}),
		).toBeVisible()
	})

	test('should display a loading state until the API responds', async ({ page }) => {
		// Given
		let releaseResponse: () => void = () => undefined

		const pendingResponse = new Promise<void>((resolve) => {
			releaseResponse = resolve
		})

		await page.route(questionsUrl, async (route) => {
			await pendingResponse

			await route.fulfill({
				status: 200,
				headers: corsHeaders,
				json: mockQuestions,
			})
		})

		await page.goto('/')

		const loadingHeading = page.getByRole('heading', {
			name: 'Loading quiz...',
		})

		const questionHeading = page.getByRole('heading', {
			name: mockQuestions[0].text,
		})

		try {
			// When
			await Promise.all([
				page.waitForRequest(questionsUrl),
				page.getByRole('button', { name: 'Start Quiz' }).click(),
			])

			// Then
			await expect(loadingHeading).toBeVisible()
			await expect(questionHeading).not.toBeVisible()

			// When
			releaseResponse()

			// Then
			await expect(questionHeading).toBeVisible()
			await expect(loadingHeading).not.toBeVisible()
		} finally {
			releaseResponse()
		}
	})
})
