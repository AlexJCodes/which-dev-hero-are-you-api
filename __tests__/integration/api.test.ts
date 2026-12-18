import { readFileSync } from 'node:fs'
import { parseEnv } from 'node:util'
import type { Express } from 'express'
import request from 'supertest'
import { afterAll, beforeAll, describe, expect, test, vi } from 'vitest'

let app: Express
let db: typeof import('../../src/config/database').db | undefined

beforeAll(async () => {
	const testEnv = parseEnv(readFileSync('.env.test', 'utf8'))

	if (!testEnv.DB_PASSWORD) {
		throw new Error('Missing test database password')
	}

	const environment = {
		DB_HOST: '127.0.0.1',
		DB_PORT: '3307',
		DB_NAME: 'dev_hero_test',
		DB_USER: 'dev_hero_test',
		DB_PASSWORD: testEnv.DB_PASSWORD,
		DB_SSL_MODE: 'disabled',
	}

	for (const [key, value] of Object.entries(environment)) {
		vi.stubEnv(key, value)
	}

	db = (await import('../../src/config/database')).db
	app = (await import('../../src/app')).app
})

afterAll(async () => {
	try {
		await db?.end()
	} finally {
		vi.unstubAllEnvs()
	}
})

describe('API integration', () => {
	test('should report a healthy database connection', async () => {
		const response = await request(app).get('/health')

		expect(response.status).toBe(200)
		expect(response.body).toEqual({
			status: 'ok',
			database: 'connected',
		})
	})

	test('should create and retrieve a quiz submission', async () => {
		// Given
		const answers = Array(7).fill('yoda')

		// When
		const response = await request(app).post('/submissions').send({
			username: 'Integration Test',
			answers,
		})

		const id = response.body.id

		try {
			// Then
			expect(response.status).toBe(201)
			expect(response.body.resultId).toBe('yoda')
			expect(typeof id).toBe('string')

			const saved = await request(app).get(`/submissions/${id}`)

			expect(saved.status).toBe(200)
			expect(saved.body.username).toBe('Integration Test')
			expect(saved.body.answers).toEqual(answers)
			expect(saved.body.resultId).toBe('yoda')
		} finally {
			if (typeof id === 'string') {
				const cleanup = await request(app).delete(`/submissions/${id}`)

				expect(cleanup.status).toBe(204)
			}
		}
	})

	test('should reject invalid character ids', async () => {
		const response = await request(app)
			.post('/submissions')
			.send({
				username: 'Integration Test',
				answers: Array(7).fill('unknown-character'),
			})

		try {
			expect(response.status).toBe(400)
			expect(response.body.success).toBe(false)
			expect(response.body.message).toBe('Answers contain invalid character ids')
		} finally {
			if (typeof response.body.id === 'string') {
				await request(app).delete(`/submissions/${response.body.id}`).expect(204)
			}
		}
	})

	test('should save a comment with a 50-character author', async () => {
		const author = 'a'.repeat(50)

		const response = await request(app).post('/characters/yoda/comments').send({
			author,
			content: 'Integration test comment',
		})

		const id = response.body.id

		try {
			expect(response.status).toBe(201)
			expect(response.body.author).toBe(author)
			expect(response.body.characterId).toBe('yoda')
		} finally {
			if (typeof id === 'number') {
				await request(app).delete(`/comments/${id}`).expect(204)
			}
		}
	})

	test('should reject a comment with a 51-character author', async () => {
		const response = await request(app)
			.post('/characters/yoda/comments')
			.send({
				author: 'a'.repeat(51),
				content: 'Integration test comment',
			})

		try {
			expect(response.status).toBe(400)
			expect(response.body.success).toBe(false)
			expect(response.body.message).toContain('max 50 characters')
		} finally {
			if (typeof response.body.id === 'number') {
				await request(app).delete(`/comments/${response.body.id}`).expect(204)
			}
		}
	})
})
