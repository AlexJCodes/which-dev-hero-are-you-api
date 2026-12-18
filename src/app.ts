import cors from 'cors'
import express, { type Request, type Response } from 'express'
import helmet from 'helmet'
import { env } from './config/env'
import { errorHandler } from './middleware/errorHandler'
import { notFoundHandler } from './middleware/notFoundHandler'
import { charactersRouter } from './routes/characters.routes'
import { commentsRouter } from './routes/comments.routes'
import { healthRouter } from './routes/health.routes'
import { questionsRouter } from './routes/questions.routes'
import { statsRouter } from './routes/stats.routes'
import { submissionsRouter } from './routes/submissions.routes'

export const app = express()

app.use(helmet())
app.use(express.json())

app.use(
	cors({
		origin: env.clientOrigins,
	}),
)

app.get('/', (_req: Request, res: Response) => {
	res.json({
		message: 'Welcome to the Which Dev Hero Are You API!',
	})
})

app.use('/health', healthRouter)
app.use('/questions', questionsRouter)
app.use('/characters', charactersRouter)
app.use('/submissions', submissionsRouter)
app.use('/stats', statsRouter)
app.use(commentsRouter)

app.use(notFoundHandler)
app.use(errorHandler)
