<div align="center">

<img src="docs/assets/hero.svg" width="100%" alt="Zoreon: ops chat for infrastructure cutovers. Self-hosted war rooms, threads and huddles.">

[![CI](https://github.com/zyvorai/zoreon/actions/workflows/ci.yml/badge.svg)](https://github.com/zyvorai/zoreon/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/zyvorai/zoreon?label=release&color=0071e3)](https://github.com/zyvorai/zoreon/releases)
[![License: Zyvor Production Licence v2.0](https://img.shields.io/badge/license-Zyvor_Production_Licence_v2.0-0071e3)](LICENSE)

[Quickstart](#quickstart) &nbsp;·&nbsp; [Deploy](docs/CUSTOMER.md) &nbsp;·&nbsp; [Architecture](docs/ARCHITECTURE.md) &nbsp;·&nbsp; [Documentation](docs/README.md)

</div>

![Mattermost is the tape and Zoreon is the product: browser, Zoreon, optional Mattermost and Postgres](docs/ux/readme-how-it-works.jpg)

Zoreon is self-hosted team chat for infrastructure cutovers: war rooms, threads, search and audio or video huddles in the browser. It is for the teams running a migration or a go-live who want that conversation on their own servers, with or without Mattermost behind it.

<a id="quick-start"></a>

## Quickstart

To run it from source for development (an embedded database is used when `DATABASE_URL` is not set):

```bash
git clone https://github.com/zyvorai/zoreon.git
cd zoreon
npm install
npm run dev
```

Open <http://localhost:8080/login>.

<a id="deploy"></a>

To self-host with Docker Compose:

```bash
cp .env.example .env   # secrets + ZOREON_BOOTSTRAP_ADMIN_EMAIL
docker compose up -d --build
BASE_URL=http://localhost:8080 ./scripts/customer-smoke.sh
```

Admin bootstrap, TLS, SMTP and Mattermost: [Customer guide](docs/CUSTOMER.md). Kubernetes: [Helm](docs/HELM.md). Single host with podman and systemd: [Deploy](docs/DEPLOY.md).

<a id="what-you-get"></a>

## What you get

| Feature | What it does |
|---|---|
| **War rooms and chat** | Channels, DMs, threads, reactions and markdown. |
| **Cutover extras** | Stars, pins, bookmarks, remind-in-1h and war-room waves. |
| **Search** | Filters `from:` `in:` `has:` `before:` `after:` and saved searches. |
| **Huddles** | In-channel audio and video over WebRTC. |
| **Mattermost tape** | Optional durable history when `MATTERMOST_URL` and `MATTERMOST_TOKEN` are set; otherwise a local SQL message path. |
| **Invite-gated sign-in** | Email and password, Google or X; workspace admins, retention and an audit log. |
| **Self-hosted** | Compose, Helm or podman and systemd; realtime across replicas with Postgres `LISTEN`/`NOTIFY`. |

Web Push needs `VAPID_*` keys. SMTP invites are optional: multi-use links and mailto work without it.

## Documentation

| Topic | Pages |
|---|---|
| Start | [Overview and screenshots](docs/OVERVIEW.md) · [Customer guide](docs/CUSTOMER.md) · [All pages](docs/README.md) |
| Deploy | [Helm](docs/HELM.md) · [Single host](docs/DEPLOY.md) · [Environment](docs/ENV.md) |
| Operate | [Operations](docs/OPERATIONS.md) · [Testing](docs/TESTING.md) |
| Design | [Architecture](docs/ARCHITECTURE.md) |

## License

**Free, with no order** ([Zoreon Free Use Addendum](FREE-USE-ADDENDUM.md)): evaluate on any number of nodes for 60 days (no production use), or run up to 3 nodes, production included. This applies where other text here says a paid order is needed.

Zoreon is source-available under the [Zyvor Production Licence v2.0](LICENSE) (SPDX `LicenseRef-Zyvor-Production-2.0`). Under the [Free Use Addendum](FREE-USE-ADDENDUM.md), evaluation is free for 60 days on any number of nodes (no production use), and use on up to 3 nodes for your own internal operations, production included, is free; beyond that a paid Order is needed · [Zyvor AI Labs](https://zyvor.dev).

**Price:** US$3 per user per month excl. tax, with a minimum order of US$900. Buy: [zyvor.dev/buy](https://zyvor.dev/buy). Orders of USD 5,000 or more and quotes are invoiced in USD through Skydo.

**Zyvor Enterprise** adds what production teams ask for: supported releases, deployment and upgrade guidance, priority incident triage, a named technical contact and 24x7 critical intake. Plans and terms: [docs/SUBSCRIPTION-MODEL.md](docs/SUBSCRIPTION-MODEL.md) · [Pricing](https://zyvor.dev/pricing?utm_source=github&utm_medium=zoreon&utm_campaign=readme_license) · [sales@zyvor.dev](mailto:sales@zyvor.dev).
