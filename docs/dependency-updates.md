# Dependency security update

## Lockfile changes

- Backend. `mysql2` moves from 3.22.4 to 3.27.0. The backend lockfile also updates `body-parser`, `proxy-addr`, and `qs`, along with the development dependencies `brace-expansion`, `minimatch`, and `semver` and related transitive packages.
- Frontend. Vite moves from 8.2.2 to 8.4.4. The frontend lockfile also updates Rolldown from 1.2.5 to 1.5.1, its platform bindings, and related packages including PostCSS and `source-map-js`.

Both `package.json` files retain their existing dependency ranges.

## MySQL 8.4 authentication

mysql2 3.26.0 made RSA public key retrieval opt-in for full password authentication over a non-TLS connection. MySQL 8.4 uses `caching_sha2_password` by default. A successful login primes its authentication cache, so the standard Compose health check can mask a first-login failure by connecting as the application user before the API. [mysql2 changelog](https://github.com/sidorares/node-mysql2/blob/master/Changelog.md#3260-2026-11-30) · [MySQL authentication reference](https://dev.mysql.com/doc/refman/8.4/en/caching-sha2-pluggable-authentication.html)

The [database pool](../src/config/database.ts) opts in to key retrieval only when `DB_SSL_MODE=disabled` and `DB_HOST` passes the existing loopback allowlist. TLS-required connections continue to use the configured CA with `rejectUnauthorized: true`.

## Verification

The baseline and fixed API each used a separate disposable MySQL 8.4.13 container with a fresh tmpfs data directory and a loopback-only port. The probe waited for the final MySQL TCP readiness log with Docker health checks disabled. The API's first `GET /health` was the first connection attempt as the application user. The baseline loaded the pre-fix pool configuration from Git and used the same `mysql2@3.27.0` as the fixed API.

| Check | Result |
| --- | --- |
| First API connection with the pre-fix pool | HTTP 503 with `PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED` |
| First API connection with the fixed pool | HTTP 200 with `database: connected` |
| MySQL application account plugin | `caching_sha2_password` in both containers |
| External host with TLS disabled | Rejected before pool creation |
| TLS required against disposable MySQL | Negotiated TLS with the configured CA, rejected an unrelated CA, and kept key retrieval disabled |
| `npm run lint` and `npm run build` | Passed |
| `npm --prefix client run verify` | TypeScript check, lint, and Vite build passed |
| `npm run test:e2e` | 7 of 7 Chromium tests passed |
| `npm audit --omit=dev` | 0 backend production vulnerabilities |
| `npm audit` | 2 moderate backend development findings |
| `npm --prefix client audit` | 0 frontend vulnerabilities |

Local verification ran on Windows with Node.js 26.8.2 and npm 11.19.1. The disposable containers were removed after verification. GitHub Actions on Node.js 24 and a TiDB Cloud connection remain unverified for this change.

## Follow-up

- The full backend audit flags `minimatch@10.2.6` and its parent `nodemon@3.1.14`. Both entries come from the same development dependency path, which has two underlying minimatch advisories. Evaluate a Nodemon-scoped override separately. [Glob amplification advisory](https://github.com/advisories/GHSA-g3hv-75wg-m249) · [Escaping advisory](https://github.com/advisories/GHSA-c859-jr93-m5j4)
- Verify TiDB Cloud hostname matching separately before enabling `ssl.verifyIdentity`.
