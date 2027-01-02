# Changelog

## Unreleased

## 0.2.0 — 2027-01-02

**Upgrade notes (breaking):** the Helm chart no longer installs the public `change-me` secret; it generates the session signing secret and database password. An existing `change-me` value is not a safe one: replace it. Rotating the signing secret signs users out.

**Security:** no published default secrets, and better-auth 1.7 and other dependencies with critical and high advisories upgraded.

### Security

- better-auth 1.6.35 -> 1.7.x (supersedes the "held at 1.6.x" note below). The broker redirect URI stays `/api/auth/oauth2/callback/<id>` and accounts keep the same key, so no broker or database change is needed (`src/lib/auth/broker-oauth.ts`). PKCE stays off.

### Added (round 3)

- Status-update cadence: `getIncidentStatus` server function (severity `sev1`/`sev2`/`sev3` or `intervalMinutes`, optional `owner`) reports when the next `UPDATE:`/`STATUS:` message is due, whether it is overdue, and open follow-ups (aged, oldest first, owner filter, unowned count). Channel header gets an "Update cadence" selector and overdue indicator.
- Reminders: `snoozeReminder` (same time grammar as `addReminder`; owner-checked) with Snooze 1h / 3h / Tomorrow buttons, and the Reminders inbox is split into Overdue / Today / Later.
- Search: `is:decision|followup|note|update` operator (works in SQL mode and filters Mattermost hits).
- Integration tests: `sql-queries.test.ts` runs the real search, timeline and reminder SQL against in-memory PGlite with all migrations (no Docker). SQL moved into `src/lib/zoreon/sql-queries.ts` so tests execute the shipped statements.
- Research notes: `docs/RESEARCH.md` round 3.

### Dependencies (round 3)

- In range: lucide-react 1.78 -> 1.79. Re-checked and still held: typescript 7 (typescript-eslint peer range), @types/node 26 (CI/Docker are Node 24), nitro (only an rc is newer).
- better-auth 1.7.27 evaluated and **held at 1.6.x**. Typecheck shows exactly two breaks: `genericOAuthClient` is gone from `better-auth/client/plugins`, and `auth.api.signInWithOAuth2` is gone. In 1.7 the `genericOAuth` plugin registers providers as core social providers: sign-in goes through `signIn.social` / `auth.api.signInSocial` (`provider` instead of `providerId`) and the callback is the core `/api/auth/callback/<id>` instead of `/api/auth/oauth2/callback/<id>`. Porting the two call sites is mechanical, but the auth broker's preview client only accepts `https://*.grok-sandbox.com/api/auth/oauth2/callback/*` (see `src/lib/auth/preview.ts`), so sign-in would fail until the broker allows the new path (a per-provider `redirectURI` override would pin the host and break dynamic preview origins). Needs a broker change; not ported, and nothing could be tested against the broker here.

- Export formats `csv`, `retro` (incident review skeleton), `digest` (catch-up brief) and a `highlightsOnly` filter; JSON gains an `insights` object. DECISION:/TODO:/NOTE:/checkbox markers are extracted with owners. Export button is now a menu. See `docs/TIMELINE.md`. Inspired by incident.io (pinned/decision timelines), Mattermost Playbooks (retrospective reports), Rootly/FireHydrant (notes, action items, catch-up).
- Reminders accept natural times (`in 30m`, `3pm`, `tomorrow 9am`, `friday`) via `when` + `tzOffsetMinutes`, and `remindAt` is now validated (future, within a year).

- Incident timeline export: `exportTimeline` server function and an Export button in the channel header. Markdown or JSON; secrets redacted; control/bidi characters stripped; Markdown/HTML escaped; capped at 5000 messages and 8000 characters per message. Each export writes a `timeline.export` row to the audit log. See `docs/TIMELINE.md`.
- Message rate limiting and size guard on send/edit (`ZOREON_RATE_MESSAGES_PER_MIN`, `ZOREON_MAX_MESSAGE_CHARS`) and export limiting (`ZOREON_RATE_EXPORTS_PER_MIN`), with clear errors.
- Unit tests for all of the above (hostile Markdown/HTML, huge payloads, malformed input, SQL-shaped input).

### Dependencies (round 2)

- Majors: jose 6.2.9 -> 6.2.18 (still exact pin), kysely 0.28 -> 0.29, @electric-sql/pglite 0.5 -> 0.6, web-push 3 -> 4. Typecheck, 93 unit tests and the production build pass; the DB/push paths have no integration test here, so those four are unexercised at runtime.
- In range: recharts 3.11.1, typescript-eslint 8.74, better-auth 1.6.35.
- Held back: better-auth 1.7 (`genericOAuthClient` / `signInWithOAuth2` no longer exposed where `src/lib/auth` imports them; needs a migration), typescript 7 (typescript-eslint peer range), @types/node 26 (CI/Docker are Node 24), nitro (only an rc is newer).

### Dependencies (earlier major bumps)

Root app (verified with lint, typecheck, unit tests and build on Node 22.23):

- eslint 9 -> 10, @eslint/js 9 -> 10, eslint-plugin-react-hooks 5 -> 7, eslint-plugin-react-refresh 0.4 -> 0.5. The new react-hooks compiler rules `set-state-in-effect` and `purity` are set to warn (18 warnings, 0 errors). Fixed the three newly flagged errors (`no-empty`, `preserve-caught-error`, `no-useless-assignment`).
- @vitejs/plugin-react 5 -> 6, globals 15 -> 17, @hookform/resolvers 5 -> 7, lucide-react 0.x -> 1.x, react-day-picker 9 -> 10, recharts 2 -> 3, @tanstack/react-table 8 -> 9. The last five are declared but not imported anywhere in `src/`, so the bump cannot break runtime code.
- @types/node 22 -> 24 (matches the new Node 24 pins).
- All other dependencies moved to the latest in-range release (react 19.3.1, vite 8.3.8, radix-ui, tanstack router/start/query, zod 4.6, playwright 1.65, prettier 3.10, typescript-eslint 8.73, ...).

Website (docs site): react / react-dom 19.3.1; build and typecheck pass.

### Held back

- typescript 7: typescript-eslint 8.73 refuses TS 7 at load time (peer range `<6.1.0`), and the website extends `@docusaurus/tsconfig`, which still sets the removed `baseUrl`. Root stays on 5.9, website on ~6.0.
- better-auth 1.6 -> 1.7, jose 6.2.9 (exact pin) -> 6.2.18, web-push 3 -> 4: auth, session and crypto code; no equivalence tests exist here, so kept.
- kysely 0.28 -> 0.29, @electric-sql/pglite 0.5 -> 0.6, pg, nodemailer: database/driver family; in-range updates only (pg 8.23.1, kysely 0.28.20, pglite 0.5.17).
- nitro 3.0.260610-beta (exact pin plus an `nf3` override): the only newer release is an rc; kept.
- postgres:16-alpine (docker-compose, Helm chart, CI service): database major held; tag verified to exist.

### CI / Docker

- Dockerfile base image node:22-bookworm-slim -> node:24-bookworm-slim (tag verified on Docker Hub). CI node-version 22 -> 24. NOT tested on Node 24: this host only has Node 22. The app, tests, build and image build were not run on 24.
- Actions: checkout v7, setup-node v7, upload-artifact v7, upload-pages-artifact v5, deploy-pages v5 (versions taken from sibling-repo verification; not re-verified against the Marketplace here).

### Fixed

- Security: SQL-mode message search returned messages from DMs the caller was not a member of. DMs are now filtered by membership; search filters apply before the result cap.
- Message search: `%`, `_` and backslash typed by users are now escaped, so they match literally instead of acting as LIKE wildcards (values were always parameterised; no SQL injection).
- Lint gate: pre-existing `no-empty` error in `client.server.ts`.
