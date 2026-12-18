import { afterEach, describe, expect, test, vi } from 'vitest'

const API_URL = 'http://mock-api.test'

const mockQuestions = [
	{
		id: 'q1',
		text: 'What kind of developer are you?',
		options: [
			{
				id: 'q1-a1',
				text: 'I prefer clean code.',
				characterId: 'yoda',
			},
		],
	},
]

afterEach(() => {
	vi.unstubAllGlobals()
	vi.unstubAllEnvs()
	vi.resetModules()
})

describe('getQuestions', () => {
	test('should return questions from a successful API response', async () => {
		// Given
		vi.stubEnv('VITE_API_BASE_URL', API_URL)

		const fetchMock = vi.fn().mockResolvedValue(Response.json(mockQuestions))

		vi.stubGlobal('fetch', fetchMock)

		const { getQuestions } = await import('../../client/src/api/questionsApi')

		// When
		const questions = await getQuestions()

		// Then
		expect(questions).toEqual(mockQuestions)
		expect(fetchMock).toHaveBeenCalledExactlyOnceWith(`${API_URL}/questions`)
	})

	test('should throw an error when the API returns 500', async () => {
		vi.stubEnv('VITE_API_BASE_URL', API_URL)

		vi.stubGlobal(
			'fetch',
			vi
				.fn()
				.mockResolvedValue(Response.json({ message: 'Internal server error' }, { status: 500 })),
		)

		const { getQuestions } = await import('../../client/src/api/questionsApi')

		await expect(getQuestions()).rejects.toThrow('Failed to fetch questions.')
	})
})
