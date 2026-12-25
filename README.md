# Which Dev Hero Are You?

Take a developer personality quiz, explore six original developer heroes, and share your result. Links with `?submission=<id>` load the saved result when opened or refreshed.

[Play the live quiz](https://which-dev-hero.vercel.app/) · [Live API health](https://which-dev-hero-api.onrender.com/health)

## Contents

- [Testing and course assignments](#testing-and-course-assignments)
  - [Assignment 1 – E2E testing](#assignment-1--e2e-testing)
  - [Assignment 2 – Unit, integration and mocking](#assignment-2--unit-integration-and-mocking)
- [Getting started](#getting-started)
- [Running tests](#running-tests)
- [Continuous integration](#continuous-integration)
- [Technical documentation](#technical-documentation)

## Testing and course assignments

### Assignment 1 – E2E testing

I chose Playwright because I can follow the same steps a user takes in Chromium and check both what the page shows and which requests the browser sends. The original suite has seven tests. It uses the local frontend, test API and seeded MySQL database. The current suite also includes four mocked tests from assignment 2.

| Flow | What the original test checks |
| --- | --- |
| [Open the landing page](__tests__/e2e/landing.spec.ts) | The heading, username field, Start Quiz and Explore Heroes are visible. |
| [Explore heroes](__tests__/e2e/explore.spec.ts) | The roster contains all six named heroes and Back returns to the landing page. |
| [Finish the quiz](__tests__/e2e/quiz.spec.ts) | Seven seeded answers display Alex's Elder Byte result, its subtitle and Copy result link. The URL includes a submission ID. |
| [Try to continue without an answer](__tests__/e2e/quiz.spec.ts) | The first question appears and Next question is disabled. |
| [Open a saved result link](__tests__/e2e/result.spec.ts) | A submission created for the test shows Alex, Elder Byte and The Wise Refactor Master. |
| [Open an invalid result link](__tests__/e2e/result.spec.ts) | The API returns HTTP 404. The page shows Result not found and Back to start takes the user to the landing page. |
| [Double-click Reveal my hero](__tests__/e2e/quiz.spec.ts) | Exactly one POST is sent while a submission is pending, and Elder Byte is displayed. |

Each test gets its own page. Tests that create results delete them in `finally` blocks, including when an assertion fails.

I chose **Biome** to get fast feedback on TypeScript lint issues, including in the tests. I chose **GitHub Actions** to run the same checks for every PR targeting `main` and make the results and Playwright reports available for review. The branch rules require a PR and a passing `Quality checks` job before merging.

#### BUG-01 – Duplicate quiz submissions

Double-clicking **Reveal my hero** while the first POST was still pending could send a second POST to `/submissions`. Both could create a result with its own ID and share link. The regression test holds POSTs during the double-click, then forwards them to the real test API. It expects one request and the Elder Byte result. Excerpt from [quiz.spec.ts](__tests__/e2e/quiz.spec.ts).

```ts
await page.route(submissionsUrl, async (route) => {
    if (route.request().method() === 'POST') {
        await pendingSubmission
    }

    await route.continue()
})

// After selecting the seven answers:
await revealButton.dblclick()
releaseSubmissions()
await expect(page.getByRole('heading', { name: 'Elder Byte', level: 1 })).toBeVisible()
expect(submissionRequests).toHaveLength(1)
```

The submit handler in [client/src/app.ts](client/src/app.ts) now checks `isSubmitting` before sending the request. The flag is scoped to the quiz view and `finally` clears it after success or failure. Excerpt from the fix.

```ts
if (isSubmitting) {
    return
}

isSubmitting = true

try {
    const submission = await createSubmission({
        username: playerName,
        answers,
    })
    // Render the saved result.
} catch (error) {
    console.error(error)
    // Render the error state.
} finally {
    isSubmitting = false
}
```

The guard prevents repeat submissions within the same quiz view. The button stays visually enabled, and two valid POSTs that reach the API can still create separate results.

| Stage | Evidence |
| --- | --- |
| RED | Three consecutive local runs reproduced the bug. CI expected one POST and received two, with **6 passed and 1 failed**. Branch protection blocked the merge. [Regression test commit](https://github.com/AlexJCodes/which-dev-hero-are-you-api/commit/bcadc4d) · [Red CI on `4873d1c`](https://github.com/AlexJCodes/which-dev-hero-are-you-api/actions/runs/49897909652) |
| GREEN | The same regression test passed after the frontend fix, with **7 passed in 6.7 seconds** in CI. Both runs uploaded a Playwright report and cleaned up the temporary test database. [Fix commit](https://github.com/AlexJCodes/which-dev-hero-are-you-api/commit/8204a17) · [Green CI](https://github.com/AlexJCodes/which-dev-hero-are-you-api/actions/runs/50039356191) · [Merged PR #48](https://github.com/AlexJCodes/which-dev-hero-are-you-api/pull/48) |

Before adding the regression test, the six-test suite passed three consecutive local runs on 16 December 2026. The test database had the same submission IDs before and after each run. Two deliberate assertion failures also verified cleanup for a browser submission and a saved-link setup submission.

#### AI assistance and video

I chose the behaviours and expected results, wrote the Playwright tests with ChatGPT and ran them myself. Codex reviewed the tests and proposed a refactor. I found it unnecessarily complex and asked to restore the original structure. I kept the submission cleanup and shared test API URL. Codex verified cleanup by deliberately failing assertions. [AI log](docs/testing/ai-log.md)

**Video pending.** In the five-minute presentation I will run the seven assignment 1 tests, show BUG-01 before and after the fix, and explain my choice of tools and how I reviewed the AI help. The video and repo link still need to be submitted. [Assignment 1 checklist and video plan](docs/testing/assignment-1.md)

### Assignment 2 – Unit, integration and mocking

I used Vitest for isolated logic and API-function tests, Supertest for the real Express app and local MySQL database, and Playwright for browser flows. Supertest exercises Express routes, validation and repositories together. The `getQuestions` tests call the API function in isolation with a mocked `fetch`. I added Vitest in a [separate framework commit](https://github.com/AlexJCodes/which-dev-hero-are-you-api/commit/76eb49f) and kept the implementation in [PR #50](https://github.com/AlexJCodes/which-dev-hero-are-you-api/pull/50).

#### Test table

| Test file | Type | What is tested | What is mocked |
| --- | --- | --- | --- |
| [calculateResult.test.ts](__tests__/unit/calculateResult.test.ts) | Unit (5) | The highest score wins. A single answer or identical answers return that character. Empty input returns an empty string. In the tested tie, the first character wins. | None. |
| [validateCommentInput.test.ts](__tests__/unit/validateCommentInput.test.ts) | Unit (8) | Valid names and 50-character names pass. Names with 51 characters, only whitespace or a non-string value fail. Comment text passes at 500 characters and fails at 501 or with only whitespace. | None. |
| [validateAnswers.test.ts](__tests__/unit/validateAnswers.test.ts) | Unit (3) | Valid IDs pass with one repository call. An unknown ID fails validation. Repository errors propagate. | Vitest replaces `getCharacterIds` with `vi.fn()` using `vi.mock()`. |
| [questionsApi.test.ts](__tests__/unit/questionsApi.test.ts) | Unit (2) | `getQuestions` calls the questions URL once and returns the expected JSON on success. HTTP 500 causes it to throw `Failed to fetch questions.` | Vitest mocks `fetch` with `vi.fn()` and `vi.stubGlobal()` and stubs `VITE_API_BASE_URL`. |
| [api.test.ts](__tests__/integration/api.test.ts) | Integration (5) | The database health check passes. A submission can be saved and retrieved. Invalid character IDs are rejected. A 50-character author gets HTTP 201 and a 51-character author gets HTTP 400. | Only database environment variables are stubbed. Supertest uses Express and the local MySQL test database. |
| [landing.spec.ts](__tests__/e2e/landing.spec.ts) | E2E (1) | The landing page shows the heading, username field, Start Quiz and Explore Heroes. | None. |
| [explore.spec.ts](__tests__/e2e/explore.spec.ts) | E2E (1) | All six named heroes appear. Back returns to the landing page. | None. The test uses the real test API. |
| [quiz.spec.ts](__tests__/e2e/quiz.spec.ts) | E2E (3) | Next question is disabled when no answer is selected. Seven seeded answers show Elder Byte and Copy result link with a submission ID in the URL. A double-click sends one POST and shows Elder Byte. | No response is mocked. For BUG-01, Playwright delays POST requests and forwards them to the test API with `route.continue()`. |
| [result.spec.ts](__tests__/e2e/result.spec.ts) | E2E (2) | A saved link shows the expected name and hero. A missing result returns HTTP 404 and shows an error. Back to start returns to the landing page. | None. The tests use the real test API. |
| [mocked-api.spec.ts](__tests__/e2e/mocked-api.spec.ts) | Mocked E2E (4, VG) | The page shows two fixture heroes, recovers from HTTP 500 on retry, handles an empty quiz and shows a loading message until questions arrive. | Playwright supplies responses for `GET /characters` or `GET /questions` with `route.fulfill()`. |

#### BUG-03 – Comment author length

The validation limit was 100 characters after trimming whitespace, but the `character_comments.author` column in [schema.sql](database/schema.sql) is `VARCHAR(50)`. The validator accepted names that exceeded the database column's maximum length. I reproduced this in [validateCommentInput.test.ts](__tests__/unit/validateCommentInput.test.ts) before changing the validator.

```ts
test('should reject an author with 51 characters', () => {
    expect(isValidCommentAuthor('a'.repeat(51))).toBe(false)
})
```

**RED.** The test expected `false` and received `true`. The unit run had **15 passed and 1 failed**. [Reproduction commit `108b057`](https://github.com/AlexJCodes/which-dev-hero-are-you-api/commit/108b057)

![BUG-03 red Vitest run showing that validation returned true for a 51-character author](docs/testing/screenshots/bug-03-unit-tests-red.png)

**GREEN.** I lowered the limit to 50. The same test passed with **16/16 unit tests**. Two mocked-fetch tests were added afterward, bringing the current unit total to 18. [Fix commit `bda2fc4`](https://github.com/AlexJCodes/which-dev-hero-are-you-api/commit/bda2fc4) · [Fetch and integration tests commit `d506309`](https://github.com/AlexJCodes/which-dev-hero-are-you-api/commit/d506309)

```diff
-const MAX_AUTHOR_LENGTH = 100
+const MAX_AUTHOR_LENGTH = 50
```

```sql
author VARCHAR(50) NOT NULL,
```

Both comment routes return HTTP 400 for an author name over 50 characters and state the limit in the error message. [Comment routes](src/routes/comments.routes.ts)

| Route | Updated validation message |
| --- | --- |
| `POST /characters/:characterId/comments` | `Author is required and must be a non-empty string with max 50 characters` |
| `PATCH /comments/:id` | `Author must be a non-empty string with max 50 characters` |

![BUG-03 green Vitest run showing 16 passing unit tests after the fix](docs/testing/screenshots/bug-03-unit-tests-green.png)

The [Supertest integration tests](__tests__/integration/api.test.ts) exercise the POST boundary against Express and real test MySQL. A 50-character author returns HTTP 201 and the expected author and character ID. A 51-character author returns HTTP 400, `success: false`, and a message containing `max 50 characters`. The tests clean up any comment they create. BUG-02 was deferred. [Bug reports](docs/testing/bug-report.md)

#### Mocked E2E tests for VG

| Scenario | What the test checks | Why mock it? |
| --- | --- | --- |
| Success | `GET /characters` returns HTTP 200 with two fixtures. Explore Heroes shows exactly two cards and both fixture names. | The test controls exactly which characters the frontend receives and displays. Seeded roster changes have no effect on this response. |
| HTTP 500 and retry | The first `GET /questions` produces Quiz is offline and an error message. Try again triggers a second request, which returns HTTP 200. The fixture question appears and the error disappears. | The test can produce a failure followed by recovery in a known order while the server keeps running. |
| Empty response | `GET /questions` returns HTTP 200 with `[]`. The page shows No questions found and its explanatory text. Back to start returns to the landing page. | This exercises an empty response while keeping the seeded questions in MySQL. |
| Slow response | A controlled Promise holds `GET /questions` until the test sees Loading quiz... and confirms the question is still hidden. The test releases the response, checks the question heading and confirms loading disappears. | The test controls when the response arrives and can reliably observe both states. |

The tests use descriptive names and typed `Character[]` and `Question[]` fixtures. The retry and slow-response tests reuse the same question data. `page.route()` registers the intercept and `route.fulfill()` supplies the response. Playwright waits for browser events and uses assertions that retry until the expected UI state appears. The slow test releases the Promise after checking the loading state and also releases it in `finally`. No fixed sleeps or `waitForTimeout` are needed. [Mocked tests](__tests__/e2e/mocked-api.spec.ts) · [Shared mock data](__tests__/e2e/fixtures/mock-data.ts)

The intercepted requests are fulfilled in Playwright and never reach the real API. The shared [Playwright configuration](playwright.config.ts) still starts the local frontend and backend and checks API health, which requires the local test database. The tests use no external production API or database.

I ran `npm run test:e2e:mocked` three times in a row. Each run passed **4/4** tests, in 11.7, 13.9 and 12.1 seconds.

![Three consecutive mocked Chromium runs with four passing tests in each run](docs/testing/screenshots/mocked-e2e-run-x3.png)

#### Final test results

| Suite | Passed |
| --- | ---: |
| Unit | 18/18 |
| Integration | 5/5 |
| Original E2E | 7/7 |
| Mocked E2E | 4/4 |
| Total | 34/34 |

The screenshot below shows the final unit and integration test sets passing in separate commands. It also shows an earlier seven-test Playwright run.

![Vitest output showing 18 of 18 unit tests and 5 of 5 integration tests passing](docs/testing/screenshots/unit-tests-green.png)

The combined `npm test` run shows all three suites passing, with 11 Playwright tests. The same counts passed in CI on Node.js 24 at commit `05e6abc`. [PR #50 Quality checks](https://github.com/AlexJCodes/which-dev-hero-are-you-api/actions/runs/50477877447/job/155753253811)

![Combined npm test output showing 18 unit tests, 5 integration tests and 11 Playwright tests passing](docs/testing/screenshots/all-tests-green.png)

#### AI assistance and reflection

This application is a personal side project that I have built with a lot of help from AI, which made it particularly interesting to see how testing could still uncover bugs. During these assignments, I confirmed and fixed two issues: duplicate quiz submissions and an author validation that did not match the database schema. Reproducing these bugs with failing tests and keeping the same tests after fixing them helped me understand the value of regression testing. Running the mocked E2E tests three times in a row also gave me more confidence that the results were consistent rather than just a successful single run.

I think mocking is particularly useful when testing situations that are difficult to reproduce, such as server errors, empty responses and slow network requests. At the same time, mocked tests cannot guarantee that the actual API and database work together, which is why I chose to combine different types of testing.

I wrote and implemented the tests in collaboration with ChatGPT, using it as a sounding board for different approaches, code examples and explanations. I decided what behaviour I wanted to test, what results I expected and verified the results myself, while also using Codex for code review and documentation. One thing I will take with me into future projects is the importance of introducing testing early and making it a natural part of the development process. AI can help me work more efficiently, but understanding, reviewing and verifying the code is still my responsibility.

## Getting started

Install Docker with the Compose plugin and Node.js 24, which CI also uses. Vitest supports Node.js 22 from 22.12 onward, Node.js 24, and Node.js 26 or newer. Run the commands from the repository root.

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

### Test setup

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

## Running tests

Run these commands from the repository root. Unit tests need the backend dependencies only. Start the local test MySQL database as described in [Test setup](#test-setup) for integration tests and any Playwright run, including the mocked suite. Supertest imports the Express app directly, so integration tests can run with only MySQL started.

| Command | What it does |
| --- | --- |
| `npm test` | Run unit, integration and all Playwright tests in order. |
| `npm run test:unit` | Run the 18 Vitest unit tests. |
| `npm run test:integration` | Run the five Supertest integration tests through Vitest. |
| `npm run test:e2e` | Run all 11 Playwright tests in headless Chromium. |
| `npm run test:e2e:mocked` | Run just the four mocked Playwright tests. |
| `npm run test:e2e:headed` | Run Playwright in a visible Chromium window. |
| `npm run test:e2e:ui` | Open Playwright UI mode and choose a test. |
| `npm run test:e2e:report` | Open the generated Playwright HTML report. |
| `npm run test:watch` | Watch the Vitest suites. The integration tests still need test MySQL. |

To run the seven assignment 1 tests on this branch, use:

```bash
npm run test:e2e -- landing.spec.ts explore.spec.ts quiz.spec.ts result.spec.ts
```

The HTML report is saved in `playwright-report/`. Failure screenshots and traces are saved in `test-results/`. Both directories are Git-ignored.

## Continuous integration

The workflow runs on pull requests targeting `main` and pushes to `main`. Manual runs are available once the workflow is on the default branch. The Ubuntu job uses Node.js 24 and runs `npm ci` in the root and `client`, root lint, the backend build and frontend verification. It starts MySQL with test-only credentials and the repository's schema and seed data, installs Chromium and runs `npm test`. [CI workflow](.github/workflows/ci.yml) · [GitHub Actions runs](https://github.com/AlexJCodes/which-dev-hero-are-you-api/actions)

The job attempts to upload the Playwright HTML report and any failure screenshots and traces as `playwright-report` with 14-day retention. The upload and database cleanup steps run even after a failure. Cleanup removes the temporary database volume.

After Docker Hub returned HTTP 429 on the first two attempts, I set `MYSQL_IMAGE` in CI to pull MySQL 8.4 from Amazon ECR Public. The default image for local Compose runs is still `mysql:8.4`. [Failed attempts](https://github.com/AlexJCodes/which-dev-hero-are-you-api/actions/runs/49896381720) · [Registry change](https://github.com/AlexJCodes/which-dev-hero-are-you-api/commit/4873d1c)

I wrote the original workflow with guidance from ChatGPT and worked through what each step does. Codex reviewed it and verified the original checks separately in a local Ubuntu environment with Node.js 24. [AI log](docs/testing/ai-log.md)

## Technical documentation

### Environments

| Environment | Database server | Database | MySQL port |
| --- | --- | --- | --- |
| Development | Docker MySQL 8.4 | `dev_hero_dev` | `3306` |
| Testing | Docker MySQL 8.4 | `dev_hero_test` | `3307` |
| Production | TiDB Cloud | `dev_hero_prod` | Managed by TiDB Cloud |

Production runs on **Vercel → Render → TiDB Cloud**. Vercel hosts the Vite frontend, and Render runs the Express API. The frontend uses `VITE_API_BASE_URL` to reach the API. The backend uses `CLIENT_ORIGIN` for CORS.

Both local databases bind to loopback and use `DB_SSL_MODE=disabled`. Production uses `DB_SSL_MODE=required`. Render stores the PEM CA certificate in `DB_SSL_CA`, which the API uses to verify the TiDB Cloud certificate.

### API endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | API and database status |
| `GET` | `/questions`, `/questions/:id` | Quiz questions and answer options |
| `GET` | `/characters`, `/characters/:id` | Developer heroes |
| `GET` | `/submissions`, `/submissions/:id` | Saved quiz results |
| `POST` | `/submissions` | Submit answers and get a result |
| `PATCH`, `DELETE` | `/submissions/:id` | Update or remove a submission |

### Development checks

```bash
npm run build
npm run lint
npm --prefix client run verify
```

The backend build checks TypeScript. Root lint includes `playwright.config.ts` and the TypeScript files under `__tests__/`. The frontend verification runs its type check, lint, and production build.

### Further reading

| Document | Contents |
| --- | --- |
| [Assignment 1 – E2E](docs/testing/assignment-1.md) | Requirements and video plan |
| [Assignment 2 – Unit and integration](docs/testing/assignment-2.md) | G/VG checklist and evidence |
| [Test strategy](docs/testing/test-strategy.md) | Test coverage, environments and CI verification |
| [Bug reports](docs/testing/bug-report.md) | Bugs, fixes and test results |
| [AI log](docs/testing/ai-log.md) | How I used and reviewed AI assistance |
| [Dependency security update](docs/dependency-updates.md) | Dependency changes and MySQL authentication |

Created by Alexander Johansson.
