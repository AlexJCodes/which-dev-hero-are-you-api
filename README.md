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

Created by Alexander Johansson.
