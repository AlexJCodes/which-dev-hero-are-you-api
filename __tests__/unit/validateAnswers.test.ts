import { beforeEach, describe, expect, test, vi } from 'vitest'
import { getCharacterIds } from '../../src/repositories/charactersRepository'
import { validateAnswers } from '../../src/utils/validateAnswers'

vi.mock('../../src/repositories/charactersRepository', () => ({
	getCharacterIds: vi.fn(),
}))

describe('validateAnswers', () => {
	beforeEach(() => {
		vi.resetAllMocks()

		vi.mocked(getCharacterIds).mockResolvedValue(['yoda', 'vader'])
	})

	test('should accept valid character ids', async () => {
		const result = await validateAnswers(['yoda', 'vader'])

		expect(result).toBe(true)
		expect(getCharacterIds).toHaveBeenCalledTimes(1)
	})

	test('should reject an unknown character id', async () => {
		const result = await validateAnswers(['yoda', 'unknown'])

		expect(result).toBe(false)
	})

	test('should propagate a repository error', async () => {
		vi.mocked(getCharacterIds).mockRejectedValue(new Error('Database unavailable'))

		await expect(validateAnswers(['yoda'])).rejects.toThrow('Database unavailable')
	})
})
