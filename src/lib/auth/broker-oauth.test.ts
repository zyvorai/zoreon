// Copyright 2027 Zyvor AI Labs · https://zyvor.dev
// SPDX-License-Identifier: LicenseRef-Zyvor-Production-2.0

import assert from "node:assert/strict";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import test from "node:test";
import { betterAuth } from "better-auth";
import { memoryAdapter } from "better-auth/adapters/memory";
import { brokerOAuth } from "./broker-oauth.ts";

test("broker sign-in keeps the legacy callback URL and account key", async (t) => {
  const tokenRequests: URLSearchParams[] = [];
  const broker = createServer((req, res) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      res.setHeader("content-type", "application/json");
      if (req.url === "/token") {
        tokenRequests.push(new URLSearchParams(body));
        res.end(JSON.stringify({ access_token: "at", token_type: "Bearer" }));
      } else {
        res.end(JSON.stringify({ sub: "broker-sub-1", email: "a@example.com", name: "A" }));
      }
    });
  });
  await new Promise<void>((resolve) => broker.listen(0, "127.0.0.1", resolve));
  t.after(() => broker.close());
  const issuer = `http://127.0.0.1:${(broker.address() as AddressInfo).port}`;

  const db: Record<string, Record<string, unknown>[]> = {
    user: [],
    session: [],
    account: [],
    verification: [],
  };
  const auth = betterAuth({
    baseURL: "http://localhost:8080",
    secret: "test-secret-test-secret-test-secret",
    database: memoryAdapter(db),
    plugins: [
      brokerOAuth([
        {
          providerId: "grok-google",
          clientId: "id",
          clientSecret: "secret",
          authorizationUrl: `${issuer}/authorize`,
          tokenUrl: `${issuer}/token`,
          userInfoUrl: `${issuer}/userinfo`,
          scopes: ["openid"],
          authorizationUrlParams: { idp: "google", prompt: "login" },
        },
      ]),
    ],
  });

  const signIn = async () => {
    const start = await auth.api.signInSocial({
      body: { provider: "grok-google", callbackURL: "/done" },
      asResponse: true,
    });
    const url = new URL(((await start.json()) as { url: string }).url);
    const redirectUri = url.searchParams.get("redirect_uri");
    assert.equal(redirectUri, "http://localhost:8080/api/auth/oauth2/callback/grok-google");
    assert.equal(url.searchParams.get("idp"), "google");
    assert.equal(url.searchParams.get("prompt"), "login");
    assert.equal(url.searchParams.get("code_challenge"), null);

    const cookie = start.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
    const done = await auth.handler(
      new Request(`${redirectUri}?code=c&state=${url.searchParams.get("state")}`, {
        headers: { cookie },
      }),
    );
    assert.equal(done.status, 302);
    assert.equal(done.headers.get("location"), "/done");
    assert.ok(done.headers.getSetCookie().some((c) => c.includes("session_token=")));
    assert.equal(tokenRequests.at(-1)?.get("redirect_uri"), redirectUri);
  };

  await signIn();
  await signIn();
  assert.equal(db.user.length, 1);
  assert.equal(db.account.length, 1);
  assert.equal(db.account[0].accountId, "broker-sub-1");
});
