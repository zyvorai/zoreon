// Copyright 2026 Zyvor AI Labs · https://zyvor.dev
// SPDX-License-Identifier: LicenseRef-Zyvor-Production-2.0

/**
 * `genericOAuth` for the auth broker, keeping the broker-facing contract of
 * Better Auth 1.6 on 1.7:
 *
 *  - The redirect URI stays `/api/auth/oauth2/callback/<id>`. That is what the
 *    broker has registered for deployed clients and the shared preview client;
 *    1.7 would otherwise send `/api/auth/callback/<id>`.
 *  - Accounts stay keyed by `id`, falling back to the OIDC `sub`, so existing
 *    `account` rows keep resolving to the same user.
 *  - PKCE stays off, as the broker has only been used without it.
 */
import type { BetterAuthPlugin } from "better-auth";
import { genericOAuth } from "better-auth/plugins";

type GenericOAuthConfig = Parameters<typeof genericOAuth>[0]["config"][number];

const legacyCallbackPath = (providerId: string) => `/oauth2/callback/${providerId}`;

export function brokerOAuth(configs: GenericOAuthConfig[]) {
  const plugin = genericOAuth({
    config: configs.map((config) => ({
      pkce: false,
      accountSubject: ({ profile }) => String(profile.id || profile.sub || ""),
      ...config,
    })),
  });
  const providerIds = new Set(configs.map((config) => config.providerId));

  return {
    ...plugin,
    async init(ctx) {
      const result = await plugin.init(ctx);
      for (const provider of result.context.socialProviders) {
        if (providerIds.has(provider.id)) {
          (provider as { callbackPath?: string }).callbackPath = legacyCallbackPath(provider.id);
        }
      }
      return result;
    },
    // Serve the legacy callback URL with the core `/callback/:id` endpoint.
    async onRequest(request) {
      const url = new URL(request.url);
      for (const id of providerIds) {
        const legacy = legacyCallbackPath(id);
        if (!url.pathname.endsWith(legacy)) continue;
        url.pathname = `${url.pathname.slice(0, -legacy.length)}/callback/${id}`;
        return { request: new Request(url, request) };
      }
    },
  } satisfies BetterAuthPlugin;
}
