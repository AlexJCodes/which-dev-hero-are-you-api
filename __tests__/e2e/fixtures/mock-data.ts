import type { Character } from '../../../client/src/types/character.types'
import type { Question } from '../../../client/src/types/question.types'

export const mockCharacters: Character[] = [
	{
		id: 'yoda',
		name: 'Mock Refactor Hero',
		developerType: 'The Clean Code Developer',
		description: 'A developer who values clean code.',
		strengths: ['Refactoring', 'Patience'],
		weaknesses: ['Overthinking'],
		catchphrase: 'Keep it simple.',
		imageUrl: '/images/the-wise-refactor-master.webp',
	},
	{
		id: 'darth-vader',
		name: 'Mock Review Hero',
		developerType: 'The Code Reviewer',
		description: 'A developer who values code quality.',
		strengths: ['Code review', 'Testing'],
		weaknesses: ['Perfectionism'],
		catchphrase: 'Review everything.',
		imageUrl: '/images/the-ruthless-code-reviewer.webp',
	},
]

export const mockQuestions: Question[] = [
	{
		id: 'mock-q1',
		text: 'What matters most when writing code?',
		options: [
			{
				id: 'mock-a1',
				text: 'Write clean and maintainable code.',
				characterId: 'yoda',
			},
			{
				id: 'mock-a2',
				text: 'Review every line carefully.',
				characterId: 'darth-vader',
			},
		],
	},
]
