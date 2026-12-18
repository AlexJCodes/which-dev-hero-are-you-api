import fs from 'node:fs'
import mysql from 'mysql2/promise'
import { env } from './env'

function getSslCaCertificate(): string {
	if (env.dbSslCa) {
		return env.dbSslCa.replace(/\\n/g, '\n')
	}

	if (env.dbSslCaPath) {
		return fs.readFileSync(env.dbSslCaPath, 'utf8')
	}

	throw new Error('Missing DB_SSL_CA or DB_SSL_CA_PATH environment variable.')
}

function getConnectionSecurityOptions() {
	if (env.dbSslMode === 'disabled') {
		if (!['127.0.0.1', 'localhost', '::1'].includes(env.dbHost)) {
			throw new Error('DB_SSL_MODE=disabled requires a loopback DB_HOST.')
		}
		return { allowPublicKeyRetrieval: true }
	}

	if (env.dbSslMode !== 'required') {
		throw new Error('DB_SSL_MODE must be required or disabled.')
	}

	return {
		ssl: {
			ca: getSslCaCertificate(),
			rejectUnauthorized: true,
		},
	}
}

export const db = mysql.createPool({
	host: env.dbHost,
	port: env.dbPort,
	user: env.dbUser,
	password: env.dbPassword,
	database: env.dbName,

	...getConnectionSecurityOptions(),

	connectionLimit: 10,
})
