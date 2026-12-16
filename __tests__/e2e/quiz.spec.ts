import { expect, type Request, test } from '@playwright/test'
import { TEST_API_URL } from './test-environment'

const submissionsUrl = `${TEST_API_URL}/submissions`

// Test to verify that the quiz cannot be continued without selecting an answer
test.describe('Quiz', () => {
	test('should not allow continuing without selecting an answer', async ({ page }) => {
		// Given
		await page.goto('/')

		// When
		await page.getByPlaceholder('Anonymous Dev').fill('Alex')
		await page.getByRole('button', { name: 'Start Quiz' }).click()

		// Then
		await expect(
			page.getByRole('heading', {
				name: 'A bug appears 10 minutes before demo. What do you do?',
				level: 1,
			}),
		).toBeVisible()

		// assertion
		await expect(page.getByRole('button', { name: 'Next question' })).toBeDisabled()
	})
})

// Test to complete the quiz and verify the correct hero is displayed
test('should complete the quiz and display the correct hero', async ({ page, request }) => {
	// Given
	await page.goto('/')

	const answers = [
		'Pause and understand the root cause first.',
		'Useful, but verify everything.',
		'Study it until wisdom appears.',
		'Quiet room, tea, and clean thoughts.',
		'Break it into small logical pieces.',
		'Guide them patiently.',
		'Unnecessary complexity.',
	]

	const submissionRequests: Request[] = []
	page.on('request', (submissionRequest) => {
		if (submissionRequest.method() === 'POST' && submissionRequest.url() === submissionsUrl) {
			submissionRequests.push(submissionRequest)
		}
	})

	try {
		// When
		await page.getByPlaceholder('Anonymous Dev').fill('Alex')
		await page.getByRole('button', { name: 'Start Quiz' }).click()

		for (const [index, answer] of answers.entries()) {
			await page.getByRole('button', { name: answer }).click()

			const buttonName = index === answers.length - 1 ? 'Reveal my hero' : 'Next question'

			const continueButton = page.getByRole('button', {
				name: buttonName,
			})

			await expect(continueButton).toBeEnabled()
			await continueButton.click()
		}

		// Then
		await expect(page.getByRole('heading', { name: 'Elder Byte', level: 1 })).toBeVisible()

		await expect(page.getByText('Alex, your dev hero is', { exact: true })).toBeVisible()

		await expect(page.getByText('The Wise Refactor Master', { exact: true })).toBeVisible()

		await expect(page.getByRole('button', { name: 'Copy result link' })).toBeVisible()

		await expect(page).toHaveURL(/[?&]submission=[^&]+/)
	} finally {
		for (const submissionRequest of submissionRequests) {
			const response = await submissionRequest.response()

			if (response?.ok()) {
				const submission = await response.json()
				const cleanup = await request.delete(`${submissionsUrl}/${submission.id}`)

				expect(cleanup.status()).toBe(204)
			}
		}
	}
})
