import { describe, expect, test } from 'vitest'
import { calculateResult } from '../../src/utils/calculateResult'

describe('calculateResult', () => {
	test('should return the character with the highest score', () => {
		// Given
		const answers = ['yoda', 'vader', 'yoda', 'yoda', 'vader']

		// When
		const result = calculateResult(answers)

		// Then
		expect(result).toBe('yoda')
	})

	test('should return the character when only one answer exists', () => {
		expect(calculateResult(['vader'])).toBe('vader')
	})

	test('should handle identical answers', () => {
		expect(calculateResult(['yoda', 'yoda', 'yoda'])).toBe('yoda')
	})

	test('should return an empty string when no answers exist', () => {
		expect(calculateResult([])).toBe('')
	})

	test('should return the first encountered character when scores are tied', () => {
		expect(calculateResult(['yoda', 'vader'])).toBe('yoda')
	})
})
