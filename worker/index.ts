// Hourly cron refreshes the activity JSON in KV, and the site reads it through
// the fetch handler. Deploy with `bun run deploy:worker`.

import { type ActivityData, collectActivity } from "./refresh";

interface KVNamespace {
  get<T>(key: string, type: "json"): Promise<T | null>;
  put(key: string, value: string): Promise<void>;
}

interface Env {
  athaurian_activity: KVNamespace;
  GITHUB_TOKEN?: string;
}

const KEY = "activity";
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function json(body: unknown, status: number, headers: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...headers, "Content-Type": "application/json; charset=utf-8" },
  });
}

async function refresh(env: Env): Promise<void> {
  const previous = await env.athaurian_activity.get<ActivityData>(KEY, "json");
  const { data, errors } = await collectActivity({ previous, token: env.GITHUB_TOKEN });
  for (const error of errors) console.warn(error);
  await env.athaurian_activity.put(KEY, JSON.stringify(data));
}

export default {
  async scheduled(_controller: unknown, env: Env): Promise<void> {
    await refresh(env);
  },

  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname !== "/activity.json") {
      return new Response("Not found", { status: 404, headers: CORS });
    }
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS });
    }
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method not allowed", { status: 405, headers: CORS });
    }

    const data = await env.athaurian_activity.get<ActivityData>(KEY, "json");
    if (!data) {
      return json({ error: "activity unavailable" }, 503, {
        ...CORS,
        "Cache-Control": "no-store",
      });
    }
    return json(data, 200, { ...CORS, "Cache-Control": "public, max-age=300" });
  },
};
