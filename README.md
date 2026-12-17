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

Copy `.env.test.example` to `.env.test` if it does not exist. Keep the test database settings from the example and set separate test values for `DB_PASSWORD` and `MYSQL_ROOT_PASSWORD`. Run the Compose command from a shell without exported database variables, since Compose gives those values priority over `.env.test`. The test Compose project uses its own MySQL container and volume.

```bash
npm ci
npm --prefix client ci
npx playwright install chromium
docker compose --env-file .env.test -p which-dev-hero-test up -d --wait
```

Playwright builds and starts the test API at `http://localhost:3001` and starts Vite at `http://localhost:5174`. The API uses `dev_hero_test` on `127.0.0.1:3307` with the password from `.env.test`. Playwright waits for the API's database health check and sets `VITE_API_BASE_URL` to the test API for the frontend. Leave both app ports free before you start. Playwright stops both app servers when it exits. The MySQL container stays running until you stop it with Compose.

### Stop the local services

If you started the API and frontend yourself, stop them with `Ctrl+C` in their respective terminals. Run the `down` command for each database you want to stop.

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
npm run lint
npm --prefix client run verify
```

The backend build checks TypeScript. Root lint includes `playwright.config.ts` and the TypeScript files under `__tests__/`. The frontend verification runs its type check, lint, and production build.

## Continuous integration

The [CI workflow](.github/workflows/ci.yml) runs on pull requests targeting `main` and pushes to `main`. Manual runs are available once the workflow is on the default branch. The Ubuntu job uses Node.js 24 and `npm ci` in both the root and `client`. It runs root lint, the backend build, frontend verification, and all seven Playwright tests in headless Chromium.

CI starts a temporary MySQL database with test-only credentials and loads the repository's schema and seed data. After Playwright finishes, the job uploads the HTML report and any failure screenshots and traces as `playwright-report`, with 14-day retention. The upload and database cleanup steps also run after a test failure. Cleanup removes the database volume.

After Docker Hub returned HTTP 429 on the first two attempts, I set `MYSQL_IMAGE` in CI to pull MySQL 8.4 from Amazon ECR Public. The default image for local Compose runs is still `mysql:8.4`. [Failed attempts](https://github.com/AlexJCodes/which-dev-hero-are-you-api/actions/runs/49896381720) · [Registry change](https://github.com/AlexJCodes/which-dev-hero-are-you-api/commit/4873d1c)

I wrote the workflow manually with guidance from ChatGPT and worked through what each step does. Codex reviewed the workflow and verified the checks separately in a local Ubuntu environment with Node.js 24. For runs on GitHub-hosted runners and downloadable reports, see the [GitHub Actions tab](https://github.com/AlexJCodes/which-dev-hero-are-you-api/actions).

## Testing and course assignments

I'm using this project for both testing assignments. For assignment 1, I tested the main user flows in Chromium. Then I want to look closer at the logic, API calls and error handling and aim for VG in assignment 2.

The documentation below is in Swedish and will be updated as I work through the assignments.

| Document | Contents |
| --- | --- |
| [Assignment 1 – E2E](docs/testing/assignment-1.md) | Requirements and video plan |
| [Assignment 2 – Unit and integration](docs/testing/assignment-2.md) | G/VG requirements and checklist |
| [Test strategy](docs/testing/test-strategy.md) | Test coverage, environments and CI verification |
| [Bug reports](docs/testing/bug-report.md) | Bugs, fixes and test results |
| [AI log](docs/testing/ai-log.md) | How I've used and reviewed AI assistance |

### Running the tests

Run the commands below from the repository root. Start the test database as described in [Testing](#testing) before running tests.

| Command | What it does |
| --- | --- |
| `npm run test:e2e` | Run the Chromium tests headless. |
| `npm run test:e2e:headed` | Run the tests in a visible Chromium window. |
| `npm run test:e2e:ui` | Open Playwright UI mode and choose a test to run. |
| `npm run test:e2e:report` | Open the generated HTML report. |

The seven E2E tests run against the local test API and seeded MySQL database. Each test opens its own page and sets up the data it needs. I chose Playwright because I can follow the same steps a user takes in Chromium and check what the page shows and which requests the browser sends. Biome catches lint issues in the TypeScript code, and GitHub Actions runs the same checks on each PR so GitHub can block a merge when a required check fails.

| Test file | What it checks |
| --- | --- |
| [Landing](__tests__/e2e/landing.spec.ts) | The heading, username field and both main actions are visible. |
| [Explore Heroes](__tests__/e2e/explore.spec.ts) | All six named heroes are visible and Back returns to the landing page. |
| [Quiz](__tests__/e2e/quiz.spec.ts) | Next question is disabled without a selected answer. The seven seeded answers for Elder Byte display the expected result and create a shareable link. Double-clicking Reveal my hero sends one POST and displays Elder Byte. |
| [Result links](__tests__/e2e/result.spec.ts) | A new saved result link shows the expected name and hero. A missing submission returns HTTP 404, shows an error and offers a way back to the landing page. |

The quiz tests get submission IDs from the browser's POST responses. The saved-link test gets its own ID from the API call that creates the result. These tests delete their saved results in `finally` blocks, so cleanup also runs when an assertion fails.

The HTML report is saved in `playwright-report/`. Playwright saves failure screenshots and traces in `test-results/`. Both directories are Git-ignored. I'll add the unit and integration test commands once those suites are in place.

### Test overview (assignment 2)

The table below will be updated with the actual test files as I write them.

| Test file | Type | What is tested | What is mocked |
| --- | --- | --- | --- |
| Pending | Unit / Integration / E2E (VG) | Pending | Pending |

For the VG tests I'll also explain here why I mock each network response instead of using the real API, and link to the results from three consecutive runs.

### Bug fixes

I reproduced BUG-01 by double-clicking Reveal my hero while the first POST was pending. The submit handler could run again while it was waiting for the API, creating another saved result with a different ID. The fix sets `isSubmitting` before the API call, returns early if a submission is already pending, and resets the flag in `finally` after success or failure. The regression test stayed unchanged between the red and green runs. [BUG-01 report](docs/testing/bug-report.md#bug-01--flera-quizresultat-vid-långsamt-api-inl-1) · [PR #48](https://github.com/AlexJCodes/which-dev-hero-are-you-api/pull/48)

### Test results

On 16 December 2026, the simplified suite passed three consecutive headless Chromium runs with 6/6 tests each. The test database had the same submission IDs before and after each run. Two deliberate assertion failures also verified cleanup for the browser submission and the saved-link setup submission. The backend build, frontend verification and root lint passed.

With the regression test added, BUG-01 reproduced in three consecutive local runs. CI on `4873d1c` reported 6 passed and 1 failed, and branch protection blocked merging. After the fix in `8204a17`, CI reported 7 passed in 6.7 seconds. Both runs uploaded the Playwright report and removed the temporary test database volume. [Red CI](https://github.com/AlexJCodes/which-dev-hero-are-you-api/actions/runs/49897909652) · [Green CI](https://github.com/AlexJCodes/which-dev-hero-are-you-api/actions/runs/50039356191)

#### Screenshots

Screenshots of the passing unit and integration test suites will be added directly here after running them.

### AI-assisted work

I used ChatGPT to help me write and understand the E2E tests. Codex reviewed and refactored the six working tests, and all six still passed. I found the first refactor unnecessarily complex, so I rejected it and asked Codex to restore my original test structure. I chose to keep submission cleanup and a shared test API URL.

The simplified suite passed all six tests in three consecutive runs. Codex also verified cleanup by deliberately failing an assertion in each test that creates a submission. See the [AI log](docs/testing/ai-log.md).

### Reflection (assignment 2)

I'll add my final reflection here (5–10 sentences) on when mocking is useful, when a real integration is more appropriate, and how I used and reviewed AI during testing. This is still pending.

Created by Alexander Johansson.
