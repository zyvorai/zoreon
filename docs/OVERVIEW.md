# Zoreon overview

Why Zoreon, screenshots, features, architecture, deployment and repository layout.

[Back to the README](../README.md)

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

![Capabilities at a glance: Talk, Cutover, Find, Own it](ux/readme-capabilities.jpg)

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
| ![War room with cutover window, runbook checklist and huddle button](../screenshots/qa-home.png) | ![Thread view in a war-room channel](../screenshots/qa-thread.png) |
| A cutover war room: channels, DMs, the cutover window, the runbook checklist and the Huddle button | Replying in a thread without leaving the war room |

These are lab captures of an earlier build; the window title predates the Zoreon name.

---

## How it fits together

![Mattermost is the tape; Zoreon is the product](ux/readme-how-it-works.jpg)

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

More: **[docs/ARCHITECTURE.md](ARCHITECTURE.md)**.

> SQL tables keep the historical `agora_*` prefix. Product and repo name are **zoreon**.

---

<a id="quick-start"></a>

## Deploy

### Docker Compose (recommended)

```bash
cp .env.example .env   # secrets + ZOREON_BOOTSTRAP_ADMIN_EMAIL
docker compose up -d --build
BASE_URL=http://localhost:8080 ./scripts/customer-smoke.sh
```

Full lifecycle (bootstrap admin, TLS, SMTP, Mattermost): **[docs/CUSTOMER.md](CUSTOMER.md)**.

### Kubernetes

```bash
helm upgrade --install zoreon ./charts/zoreon \
  --namespace zoreon --create-namespace \
  --set image.repository=your-registry/zoreon \
  --set image.tag=0.1.0 \
  --set env.BETTER_AUTH_URL=https://zoreon.example.com \
  --set secret.BETTER_AUTH_SECRET="$(openssl rand -hex 32)"
```

Guide: **[docs/HELM.md](HELM.md)**.

### Advanced single-host

`scripts/deploy-remote.sh` → podman + systemd + HTTPS proxy. Defaults: `zoreon-db` / `zoreon-net` / `zoreon-pgdata` (legacy `agora-*` auto-migrated). See **[docs/DEPLOY.md](DEPLOY.md)**.

## Docs

| Doc | For |
| --- | --- |
| [CUSTOMER.md](CUSTOMER.md) | Organizations — Compose, bootstrap, TLS |
| [HELM.md](HELM.md) | Kubernetes chart |
| [TESTING.md](TESTING.md) | Unit, curl smoke, Playwright, browser checklist |
| [ENV.md](ENV.md) | Environment variables |
| [DEPLOY.md](DEPLOY.md) | Advanced podman/systemd |
| [OPERATIONS.md](OPERATIONS.md) | Day-2 host ops |
| [docs/README.md](README.md) | Index |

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

## Optional: Gateway API front door (Setura)

Besides the classic Ingress, the Helm chart can expose the service through a [Setura](https://github.com/zyvorai/zyvor-setura-gateway) Gateway API front door. It is off by default and the Ingress is unchanged.

```sh
# once per cluster: install the Setura controller
setura gateway install --image ghcr.io/zyvorai/zyvor-setura-gateway:0.10.0 --namespace setura-system | kubectl apply -f -

# then switch the chart from Ingress to Gateway (enable one, not both)
helm upgrade --install zoreon charts/zoreon --set gateway.enabled=true --set ingress.enabled=false
```

The Gateway and HTTPRoute mirror the Ingress hosts, paths and backends. Set `gateway.tls.enabled=true` for an HTTPS listener.
