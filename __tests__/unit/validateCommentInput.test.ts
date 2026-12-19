import { describe, expect, test } from 'vitest'
import { isValidCommentAuthor, isValidCommentContent } from '../../src/utils/validateCommentInput'

describe('isValidCommentAuthor', () => {
	test('should accept a valid author name', () => {
		expect(isValidCommentAuthor('Alex')).toBe(true)
	})

	test('should accept an author with 50 characters', () => {
		expect(isValidCommentAuthor('a'.repeat(50))).toBe(true)
	})

	test('should reject an author with 51 characters', () => {
		expect(isValidCommentAuthor('a'.repeat(51))).toBe(false)
	})

	test('should reject an author containing only whitespace', () => {
		expect(isValidCommentAuthor('   ')).toBe(false)
	})

	test('should reject a non-string author', () => {
		expect(isValidCommentAuthor(123)).toBe(false)
	})
})

describe('isValidCommentContent', () => {
	test('should accept content with 500 characters', () => {
		expect(isValidCommentContent('a'.repeat(500))).toBe(true)
	})

	test('should reject content with 501 characters', () => {
		expect(isValidCommentContent('a'.repeat(501))).toBe(false)
	})

	test('should reject content containing only whitespace', () => {
		expect(isValidCommentContent('   ')).toBe(false)
	})
})
