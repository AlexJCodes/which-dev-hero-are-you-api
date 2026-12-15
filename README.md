# Which Dev Hero Are You?

A fullstack developer personality quiz where users answer coding-related questions and get matched with an original developer hero archetype.

The project started as an API and database assignment, but has been expanded with a custom frontend, shareable quiz results, original hero characters, and a more polished portfolio-style user experience.

## Overview

Users can:

- enter a name before starting the quiz
- answer multiple quiz questions
- get matched with a developer hero
- explore all available heroes
- copy a shareable result link
- reload a shared result URL and fetch the result from the API

The frontend consumes data from the Express API, while the backend handles quiz questions, characters, submissions, and result calculation.

## Live Demo

Frontend:
https://which-dev-hero.vercel.app/

API:
https://which-dev-hero-api.onrender.com

## Deployment

The project is deployed with separate frontend and backend hosting.

- Frontend: Vercel
- Backend: Render
- Database: Aiven MySQL

The frontend communicates with the deployed API through the `VITE_API_BASE_URL` environment variable.
The backend uses configurable CORS origins through `CLIENT_ORIGIN`.

## Tech Stack

### Backend

- Node.js
- Express
- TypeScript
- MySQL
- Aiven MySQL
- mysql2
- dotenv
- CORS
- Helmet

### Frontend

- Vite
- TypeScript
- SCSS
- Vanilla DOM manipulation
- Fetch API
- Biome

## Features

### Quiz Flow

The quiz questions are fetched from the API. Each answer is connected to a character, and once the quiz is completed, the backend calculates the final result.

### Original Developer Heroes

The app uses original developer hero archetypes instead of existing pop culture characters.

Examples:

- The Promptsmith
- Glitch Riot
- Elder Byte
- The Night Architect
- Orbit Junior
- The Code Empress

### Shareable Results

When a quiz is completed, the frontend updates the URL with the created submission ID.

Example:

```txt
?submission=<submission-id>
```

This allows the result page to be reloaded or shared. When the URL contains a submission ID, the frontend fetches the saved submission from the API and renders the correct result.

### Explore Heroes

Users can view all possible developer heroes on a dedicated explore page.

### Deployment Preparation

The frontend uses an environment variable for the API base URL:

```env
VITE_API_BASE_URL=http://localhost:3000
```

The backend supports configurable client origins for local development and future deployment.

## Project Structure

```txt
which-dev-hero-are-you-api/
├── client/
│   ├── public/
│   │   └── images/
│   └── src/
│       ├── api/
│       ├── components/
│       ├── data/
│       ├── pages/
│       ├── styles/
│       └── types/
├── database/
├── src/
│   ├── config/
│   ├── controllers/
│   ├── routes/
│   └── utils/
└── README.md
```

## API Endpoints

### Health

```http
GET /health
```

### Characters

```http
GET /characters
GET /characters/:id
```

### Questions

```http
GET /questions
```

### Submissions

```http
GET /submissions
GET /submissions/:id
POST /submissions
DELETE /submissions/:id
```

Example request:

```json
{
	"username": "Alex",
	"answers": ["tony-stark", "deadpool", "yoda"]
}
```

Example response:

```json
{
	"id": "submission-id",
	"username": "Alex",
	"answers": ["tony-stark", "deadpool", "yoda"],
	"resultId": "tony-stark",
	"createdAt": "2026-08-31T10:00:00.000Z"
}
```

## Local Development

The previous local backend configuration pointed at an Aiven hostname that failed DNS resolution (`ENOTFOUND`). The configured CA file was also missing at its referenced path, which could stop the API during startup. Local development uses MySQL 8.4 through Docker Compose.

Use Docker with the Compose plugin and Node.js 22.12 or newer. Run the following from the repository root.

### Configure and start development

Create `.env` from `.env.example` and `client/.env` from `client/.env.example`. Back up any existing files before replacing them. Fill in `DB_PASSWORD` for the application user and `MYSQL_ROOT_PASSWORD` for the container's root user. Keep the frontend's `VITE_API_BASE_URL` set to `http://localhost:3000`.

```bash
docker compose up -d --wait
npm ci
npm --prefix client ci
npm run dev
```

In a second terminal at the repository root, start the frontend.

```bash
npm --prefix client run dev
```

The frontend runs at [localhost:5173](http://localhost:5173) (or the URL Vite prints). The API runs at [localhost:3000](http://localhost:3000). Check `/health`, `/questions`, and `/characters`, then complete the quiz and reload the resulting `?submission=...` URL.

### Start the test database

Create `.env.test` from `.env.test.example` and fill in both passwords with values specific to the test database. The test project has its own MySQL container and volume. Development uses `dev_hero_dev` on port `3306`, and test uses `dev_hero_test` on port `3307`. Both ports bind to `127.0.0.1`. The private environment files are Git-ignored.

```bash
docker compose --env-file .env.test -p which-dev-hero-test up -d --wait
```

To run a second API instance against the test database on port `3001`, use the commands below. Set `VITE_API_BASE_URL=http://localhost:3001` when starting Vite if you want to use that API from the frontend.

```bash
npm run build
node --env-file=.env.test dist/server.js
```

### Stop and restart

Stop Node and Vite with `Ctrl+C` in their respective terminals. Bring down either database using its Compose project.

```bash
docker compose down
docker compose --env-file .env.test -p which-dev-hero-test down
```

`down` preserves the named volumes. On the first start with a fresh volume, MySQL loads `database/schema.sql` followed by `database/seed.sql`. To recreate either database from those files, add `--volumes` to that project's `down` command and start it again. This permanently deletes the selected project's database and any saved results. See the [MySQL image initialization reference](https://hub.docker.com/_/mysql).

### Database TLS

The local examples set `DB_SSL_MODE=disabled`, which the API accepts only for a loopback host. Remote deployments use `DB_SSL_MODE=required` by default and verify the server certificate against the supplied CA. Set `DB_SSL_CA` to the PEM text or `DB_SSL_CA_PATH` to a readable PEM file. See the [MySQL2 TLS configuration reference](https://sidorares.github.io/node-mysql2/docs/documentation/ssl).

## Development Checks

### Frontend

From the `client` folder:

```bash
npm run format
npm run verify
```

### Backend

From the project root:

```bash
npm run build
```

## Screenshots

Screenshots will be added after final UI polish and deployment.

## Future Improvements

Planned improvements:

- deploy frontend with Vercel
- deploy backend with a Node-compatible hosting provider
- add Open Graph metadata for social sharing
- create visual result share cards
- test responsive layout on real mobile devices
- add final error/loading state polish

## Author

Created by Alexander Johansson as part of a frontend/API development portfolio project.
