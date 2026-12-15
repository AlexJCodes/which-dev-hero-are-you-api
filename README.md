# Which Dev Hero Are You?

Take a developer personality quiz, explore six original developer heroes, and share your result. Links with `?submission=<id>` load the saved result when opened or refreshed.

[Play the live quiz](https://which-dev-hero.vercel.app/) · [Live API health](https://which-dev-hero-api.onrender.com/health)

## Environments

| Environment | Database server | Database | MySQL port |
| --- | --- | --- | --- |
| Development | Docker MySQL 8.4 | `dev_hero_dev` | `3306` |
| Testing | Docker MySQL 8.4 | `dev_hero_test` | `3307` |
| Production | TiDB Cloud | `dev_hero_prod` | Managed by TiDB Cloud |

Production runs on **Vercel → Render → TiDB Cloud**. Vercel hosts the Vite frontend, and Render runs the Express API. The frontend uses `VITE_API_BASE_URL` to reach the API. The backend uses `CLIENT_ORIGIN` for CORS.

Both local databases bind to loopback and use `DB_SSL_MODE=disabled`. Production uses `DB_SSL_MODE=required`. Render stores the PEM CA certificate in `DB_SSL_CA`, which the API uses to verify the TiDB Cloud certificate.

## Local Setup

Install Docker with the Compose plugin and Node.js 22.12 or newer. Run the commands from the repository root.

### Development

For a new checkout, copy `.env.example` to `.env` and `client/.env.example` to `client/.env`. Set `DB_PASSWORD` and `MYSQL_ROOT_PASSWORD` in `.env`. The frontend example points to `http://localhost:3000`.

```bash
npm ci
npm --prefix client ci
docker compose up -d --wait
npm run dev
```

Start the frontend in a second terminal and open [localhost:5173](http://localhost:5173).

```bash
npm --prefix client run dev
```

### Testing

Copy `.env.test.example` to `.env.test` if it does not exist. Set separate values for `DB_PASSWORD` and `MYSQL_ROOT_PASSWORD`. The test Compose project uses its own MySQL container and volume.

```bash
docker compose --env-file .env.test -p which-dev-hero-test up -d --wait
```

To run the API against the test database on port `3001`, build and start it with `.env.test`.

```bash
npm run build
node --env-file=.env.test dist/server.js
```

### Stop the local services

Stop the API and frontend with `Ctrl+C` in their respective terminals. Run the `down` command for each database you want to stop.

```bash
# Development
docker compose down

# Testing
docker compose --env-file .env.test -p which-dev-hero-test down
```

Compose preserves the data volumes. On the first start with a fresh volume, MySQL loads `database/schema.sql` followed by `database/seed.sql`. Private environment files and `certs/` are Git-ignored.

## API Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | API and database status |
| `GET` | `/questions`, `/questions/:id` | Quiz questions and answer options |
| `GET` | `/characters`, `/characters/:id` | Developer heroes |
| `GET` | `/submissions`, `/submissions/:id` | Saved quiz results |
| `POST` | `/submissions` | Submit answers and get a result |
| `PATCH`, `DELETE` | `/submissions/:id` | Update or remove a submission |

## Development Checks

```bash
npm run build
npm exec -- biome lint src
npm --prefix client run verify
```

The backend build checks TypeScript. The frontend verification runs its type check, lint, and production build.

## Testing and course assignments

I'm using this project for both testing assignments. I'll start with assignment 1 and test the main user flows. Then I want to look closer at the logic, API calls and error handling and aim for VG in assignment 2.

The documentation below is in Swedish and will be updated as I work through the assignments.

| Document | Contents |
| --- | --- |
| [Assignment 1 – E2E](docs/testing/assignment-1.md) | Requirements and video plan |
| [Assignment 2 – Unit and integration](docs/testing/assignment-2.md) | G/VG requirements and checklist |
| [Test strategy](docs/testing/test-strategy.md) | Planned tests, environments and CI |
| [Bug reports](docs/testing/bug-report.md) | Bugs, fixes and test results |
| [AI log](docs/testing/ai-log.md) | How I've used and reviewed AI assistance |

### Running the tests

I'll add the actual commands for unit, integration and E2E tests, including one command to run the full suite, once they work.

### Test overview (assignment 2)

The table below will be updated with the actual test files as I write them.

| Test file | Type | What is tested | What is mocked |
| --- | --- | --- | --- |
| Pending | Unit / Integration / E2E (VG) | Pending | Pending |

For the VG tests I'll also explain here why I mock each network response instead of using the real API, and link to the results from three consecutive runs.

### Bug fixes

I've identified three possible bugs that I want to reproduce with tests before changing the code. See [bug reports](docs/testing/bug-report.md) for the current plan. I'll add the failing test, cause, fix and passing result here when verified, including the red and green CI runs for assignment 1.

### Test results

I'll add links to the E2E and CI runs here once I've run the tests.

#### Screenshots

Screenshots of the passing unit and integration test suites will be added directly here after running them.

### AI-assisted work

I've used ChatGPT to discuss the requirements, review the code and prepare the test plan and documentation. I've also used Codex to help restore the database environment. I want to write the tests myself and use AI to review them and suggest improvements. I'll add a concrete example of what I had to check or correct during the E2E work once I've done it. See [AI log](docs/testing/ai-log.md).

### Reflection (assignment 2)

I'll add my final reflection here (5–10 sentences) on when mocking is useful, when a real integration is more appropriate, and how I used and reviewed AI during testing. This is still pending.

Created by Alexander Johansson.
