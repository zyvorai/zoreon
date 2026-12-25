<div align="center">

# Zoreon

<a href="https://github.com/zyvorai/zoreon/actions/workflows/ci.yml"><img src="https://github.com/zyvorai/zoreon/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
<a href="LICENSE"><img src="https://img.shields.io/badge/License-Zyvor_Production_1.0-0f1115?labelColor=1c1c1e" alt="Zyvor Production Licence v2.0" /></a>
<a href="package.json"><img src="https://img.shields.io/badge/TypeScript-TanStack%20Start-3178c6?logo=typescript&logoColor=white&labelColor=1c1c1e" alt="TypeScript" /></a>
<a href="https://github.com/zyvorai/zoreon"><img src="https://img.shields.io/badge/GitHub-zyvorai%2Fzoreon-1c1c1e?logo=github" alt="GitHub" /></a>
<a href="docs/CUSTOMER.md"><img src="https://img.shields.io/badge/Deploy-Compose%20%7C%20Helm-ff5a15?labelColor=1c1c1e" alt="Deploy" /></a>

[![Book a demo](https://img.shields.io/badge/Book_a_demo-0071e3?style=for-the-badge)](https://zyvor.dev/schedule?utm_source=github&utm_medium=zoreon&utm_campaign=readme_hero)
[![30-day PoC](https://img.shields.io/badge/30--day_PoC-000000?style=for-the-badge)](https://zyvor.dev/poc?utm_source=github&utm_medium=zoreon&utm_campaign=readme_hero)
[![Deploy](https://img.shields.io/badge/Deploy_with_Compose_or_Helm-7d7aff?style=for-the-badge)](#quickstart)

<a href="#quickstart">Quickstart</a> ·
<a href="#deploy">Deploy</a> ·
<a href="#what-you-get">Features</a> ·
<a href="#architecture">Architecture</a> ·
<a href="#docs">Docs</a>

<img src="docs/social/zoreon-hero-dark.jpg" alt="Zoreon — ops chat for cutover" width="920" />

### War rooms on your estate. Not another chat island.

**Ops chat for infrastructure cutovers.** War rooms, threads, huddles, and runbooks — on your estate, with your secrets. Mattermost is the *tape*. Zoreon is the *product*.

**Self-hosted** · **3 deploy paths** · **Realtime across replicas** · **In-channel huddles** · **Invite-gated join**

</div>

---

## Why Zoreon

Cutover programs need a war room that lives next to the tape — not another SaaS chat island.

| When this happens… | Zoreon gives you… |
|---|---|
| The cutover war room lives in a SaaS chat you don't control | Self-hosted ops chat on Compose, Helm, or podman/systemd — your network, your secrets |
| You already run Mattermost and don't want a second source of history | Mattermost as optional durable tape; posts attribute to the signed-in user |
| The critical message from an hour ago is buried | Stars, pins, bookmarks, remind-in-1h, and search with `from:` `in:` `has:` `before:` `after:` plus saved searches |
| The bridge call happens somewhere else | In-channel audio/video huddles over WebRTC |
| Anyone with the URL could sign up | Better Auth with email/password or Google / X, and invite-gated join |
| One app replica isn't enough on cutover night | SSE with Postgres `LISTEN`/`NOTIFY` fan-out across replicas |

| | |
| --- | --- |
| **Better Auth** | Email/password + Google / X. Invite-gated join. |
| **Mattermost tape** | Optional durable channel history when you already run MM. |
| **Zoreon Postgres** | Invites, stars, pins, bookmarks, reminders, admin, search, prefs, push. |
| **Realtime** | SSE + Postgres `LISTEN`/`NOTIFY` across replicas. |
| **Huddles** | In-channel A/V over WebRTC. |
| **Self-host** | Compose, Helm, or podman/systemd — your network, your secrets. |

![Capabilities at a glance: Talk, Cutover, Find, Own it](docs/ux/readme-capabilities.jpg)

## What you get

| Surface | Details |
| --- | --- |
| Channels & DMs | Threads, reactions, edit/delete, markdown, @mentions |
| Cutover extras | Stars, pins, bookmarks, remind-in-1h, war-room waves |
| Search | Palette filters `from:` `in:` `has:` `before:` `after:` + saved searches |
| Notifications | Mute / mentions-only, desktop prefs, quiet hours |
| Admin | Workspace admins, retention, audit log |
| Invites | Multi-use link, SMTP send, or mailto |
| PWA | Service worker, manifest, offline draft outbox; Web Push with `VAPID_*` |

---

## See it live

| War room | Thread |
|---|---|
| ![War room with cutover window, runbook checklist and huddle button](screenshots/qa-home.png) | ![Thread view in a war-room channel](screenshots/qa-thread.png) |
| A cutover war room: channels, DMs, the cutover window, the runbook checklist and the Huddle button | Replying in a thread without leaving the war room |

These are lab captures of an earlier build; the window title predates the Zoreon name.

---

## How it fits together

![Mattermost is the tape; Zoreon is the product](docs/ux/readme-how-it-works.jpg)

### Architecture

```mermaid
flowchart TB
  browser["Browser · desktop shell · PWA"]
  zoreon["Zoreon · TanStack Start"]
  mm["Mattermost · optional tape"]
  pg["Postgres · auth · extras · NOTIFY"]

  browser -->|Better Auth · SSE · WebRTC| zoreon
  zoreon -->|channels / posts| mm
  zoreon --> pg
```

| Plane | Role |
| --- | --- |
| Browser | Session, SSE `/api/zoreon/events`, huddles via `/api/rtc` |
| Zoreon | Product API, invites, admin, search, overlays |
| Mattermost | Optional durable messaging when `MATTERMOST_*` is set |
| Postgres | Auth + product extras; multi-replica realtime fan-out |

More: **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)**.

> SQL tables keep the historical `agora_*` prefix. Product and repo name are **zoreon**.

---

<a id="quick-start"></a>

## Quickstart

```bash
git clone https://github.com/zyvorai/zoreon.git
cd zoreon
npm install
npm run dev
```

Open [http://localhost:8080/login](http://localhost:8080/login).

```bash
npm run typecheck && npm test && npm run build
```

## Deploy

### Docker Compose (recommended)

```bash
cp .env.example .env   # secrets + ZOREON_BOOTSTRAP_ADMIN_EMAIL
docker compose up -d --build
BASE_URL=http://localhost:8080 ./scripts/customer-smoke.sh
```

Full lifecycle (bootstrap admin, TLS, SMTP, Mattermost): **[docs/CUSTOMER.md](docs/CUSTOMER.md)**.

### Kubernetes

```bash
helm upgrade --install zoreon ./charts/zoreon \
  --namespace zoreon --create-namespace \
  --set image.repository=your-registry/zoreon \
  --set image.tag=0.1.0 \
  --set env.BETTER_AUTH_URL=https://zoreon.example.com \
  --set secret.BETTER_AUTH_SECRET="$(openssl rand -hex 32)"
```

Guide: **[docs/HELM.md](docs/HELM.md)**.

### Advanced single-host

`scripts/deploy-remote.sh` → podman + systemd + HTTPS proxy. Defaults: `zoreon-db` / `zoreon-net` / `zoreon-pgdata` (legacy `agora-*` auto-migrated). See **[docs/DEPLOY.md](docs/DEPLOY.md)**.

## Docs

| Doc | For |
| --- | --- |
| [CUSTOMER.md](docs/CUSTOMER.md) | Organizations — Compose, bootstrap, TLS |
| [HELM.md](docs/HELM.md) | Kubernetes chart |
| [TESTING.md](docs/TESTING.md) | Unit, curl smoke, Playwright, browser checklist |
| [ENV.md](docs/ENV.md) | Environment variables |
| [DEPLOY.md](docs/DEPLOY.md) | Advanced podman/systemd |
| [OPERATIONS.md](docs/OPERATIONS.md) | Day-2 host ops |
| [docs/README.md](docs/README.md) | Index |

CI on every push/PR to `main`: unit → HTTP smoke → Playwright (Postgres service).

## Layout

| Path | What |
| --- | --- |
| `src/components/desktop/` | Shell, invite/admin, palette |
| `src/components/zoreon/` | Channels, messages, threads, huddles |
| `src/lib/zoreon/` | Server API, Mattermost, mail, realtime |
| `charts/zoreon/` | Helm chart |
| `docker-compose.yml` | Greenfield Postgres + app |
| `e2e/` | Playwright smoke |
| `scripts/customer-smoke.sh` | HTTP smoke against `BASE_URL` |
| `scripts/deploy-remote.sh` | Advanced remote deploy |

---

## Maturity

Zoreon is at version **0.1.0** (`package.json`, and the image tag in the Helm example).

| Part | Status |
|---|---|
| Channels, DMs, threads, search, invites, admin, huddles, PWA | Shipped in the product |
| Mattermost tape | Optional: active when `MATTERMOST_URL` and `MATTERMOST_TOKEN` are set; otherwise a local SQL message path |
| Web Push | Optional: needs `VAPID_*` keys |
| SMTP invites | Optional: multi-use links and mailto work without it |

---

## Part of the Zyvor stack

| Product | Role next to Zoreon |
|---|---|
| **Zoreon** | Ops chat and war rooms for infrastructure cutovers |
| **[Scout](https://github.com/zyvorai/scout)** | Migration readiness and wave planning; pairs with Zoreon's war-room waves |
| **[Transiva](https://github.com/zyvorai/zyvor-transiva)** | VM export from vSphere and Nutanix; the kind of cutover step a Zoreon war room coordinates |
| **[GuestKit](https://github.com/zyvorai/zyvor-guestkit)** | Offline VM assurance and cutover Passports, next to the runbook in the war room |
| **[h2kvm](https://github.com/zyvorai/zyvor-h2kvm)** | Hypervisor-to-KVM migration; pairs with Zoreon on cutover night |

→ [zyvor.dev](https://zyvor.dev)

---

## License

**Free, with no order** ([Zoreon Free Use Addendum](FREE-USE-ADDENDUM.md)): evaluate on any number of nodes for 60 days (no production use), or run up to 3 nodes, production included. This applies where other text here says a paid order is needed.

Zoreon is source-available under the [Zyvor Production Licence v2.0](LICENSE) (SPDX `LicenseRef-Zyvor-Production-2.0`). A 30-day trial is available on request from sales@zyvor.dev (a paid evaluation Order at no charge); production and any other use needs a paid Order ([zyvor.dev/buy](https://zyvor.dev/buy)) · [Zyvor AI Labs](https://zyvor.dev).

**Price:** US$3 per user per month excl. tax, with a minimum order of US$900. Buy: [zyvor.dev/buy](https://zyvor.dev/buy). Orders of USD 5,000 or more and quotes are invoiced in USD through Skydo.

**Zyvor Enterprise** adds what production teams ask for: supported releases, deployment and upgrade guidance, priority incident triage, a named technical contact and 24x7 critical intake. Plans and terms: [docs/SUBSCRIPTION-MODEL.md](docs/SUBSCRIPTION-MODEL.md) · [Pricing](https://zyvor.dev/pricing?utm_source=github&utm_medium=zoreon&utm_campaign=readme_license) · [sales@zyvor.dev](mailto:sales@zyvor.dev).

---

<div align="center">

### Run your next cutover from your own war room

[![Book a demo](https://img.shields.io/badge/Book_a_demo-0071e3?style=for-the-badge)](https://zyvor.dev/schedule?utm_source=github&utm_medium=zoreon&utm_campaign=readme_footer)
[![30-day PoC](https://img.shields.io/badge/Start_a_30--day_PoC-000000?style=for-the-badge)](https://zyvor.dev/poc?utm_source=github&utm_medium=zoreon&utm_campaign=readme_footer)
[![Pricing](https://img.shields.io/badge/Pricing-1d1d1f?style=for-the-badge)](https://zyvor.dev/pricing?utm_source=github&utm_medium=zoreon&utm_campaign=readme_footer)
[![Contact sales](https://img.shields.io/badge/Contact_sales-2997ff?style=for-the-badge)](mailto:sales@zyvor.dev?subject=Zoreon)
[![Star on GitHub](https://img.shields.io/github/stars/zyvorai/zoreon?style=for-the-badge&logo=github&label=Star&color=2997ff)](https://github.com/zyvorai/zoreon)

</div>

## Optional: Gateway API front door (Setura)

Besides the classic Ingress, the Helm chart can expose the service through a [Setura](https://github.com/zyvorai/zyvor-setura-gateway) Gateway API front door. It is off by default and the Ingress is unchanged.

```sh
# once per cluster: install the Setura controller
setura gateway install --image ghcr.io/zyvorai/zyvor-setura-gateway:0.7.0 --namespace setura-system | kubectl apply -f -

# then switch the chart from Ingress to Gateway (enable one, not both)
helm upgrade --install zoreon charts/zoreon --set gateway.enabled=true --set ingress.enabled=false
```

The Gateway and HTTPRoute mirror the Ingress hosts, paths and backends. Set `gateway.tls.enabled=true` for an HTTPS listener.
