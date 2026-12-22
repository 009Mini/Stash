import { Hono } from "hono";

import { classifySpotifyPath, SPOTIFY_HOST_PATTERN } from "./spotify/endpoint.js";
import { patchSpotifyResponse } from "./spotify/patch.js";

type Bindings = {
  HIDE_PODCAST_RECOMMENDATIONS?: string;
};

const HOP_BY_HOP_HEADERS = [
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
];

export const app = new Hono<{ Bindings: Bindings }>();

app.onError((error, context) => {
  console.error("unhandled spotify worker error", {
    message: error instanceof Error ? error.message : String(error),
  });
  return context.json({ error: "internal_error" }, 500);
});

app.get("/", (context) => {
  return context.json({
    service: "spotify-hono-workers-backend",
    routes: "Use a Spotify Stash override to forward spclient requests.",
  });
});

app.get("/health", (context) => {
  return context.json({ ok: true });
});

app.all("/:host/*", async (context) => {
  const requestUrl = new URL(context.req.url);
  const pathSegments = requestUrl.pathname.split("/").filter(Boolean);
  const host = pathSegments.shift()?.toLowerCase() ?? "";
  const spotifyPath = pathSegments.join("/");

  if (!SPOTIFY_HOST_PATTERN.test(host)) {
    return context.json({ error: "unsupported_upstream_host" }, 400);
  }

  const endpoint = classifySpotifyPath(spotifyPath);
  if (!endpoint) {
    return context.json({ error: "unsupported_spotify_path" }, 404);
  }

  const method = context.req.method.toUpperCase();
  if (method !== "GET" && method !== "POST") {
    return context.json({ error: "unsupported_method" }, 405);
  }

  const headers = new Headers(context.req.raw.headers);
  for (const name of HOP_BY_HOP_HEADERS) headers.delete(name);
  headers.delete("host");
  headers.delete("content-length");
  headers.delete("if-none-match");
  headers.delete("if-modified-since");
  headers.set("accept-encoding", "identity");

  const requestBody = method === "POST" ? await context.req.arrayBuffer() : undefined;
  const upstreamUrl = `https://${host}/${spotifyPath}${requestUrl.search}`;

  let upstream: Response;
  try {
    upstream = await fetch(upstreamUrl, {
      method,
      headers,
      body: requestBody,
      redirect: "manual",
    });
  } catch (error) {
    console.error("spotify upstream request failed", {
      host,
      path: spotifyPath,
      message: error instanceof Error ? error.message : String(error),
    });
    return context.json({ error: "spotify_upstream_unreachable" }, 502);
  }

  if (upstream.status !== 200) {
    return upstream;
  }

  const contentEncoding = upstream.headers.get("content-encoding")?.trim().toLowerCase();
  if (contentEncoding && contentEncoding !== "identity") {
    console.warn("spotify upstream ignored identity encoding; passing response through", {
      host,
      path: spotifyPath,
      contentEncoding,
    });
    return upstream;
  }

  const input = new Uint8Array(await upstream.arrayBuffer());
  if (!input.length) {
    return new Response(null, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: cleanResponseHeaders(upstream.headers),
    });
  }

  const result = patchSpotifyResponse({
    path: spotifyPath,
    headers: Object.fromEntries(context.req.raw.headers.entries()),
    body: input,
    fullUrl: upstreamUrl,
    hidePodcastRecommendations: context.env?.HIDE_PODCAST_RECOMMENDATIONS === "true",
  });

  console.log("spotify response processed", {
    host,
    path: spotifyPath,
    kind: result.kind,
    changed: result.changed,
    reason: result.reason ?? null,
  });

  return new Response(result.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: cleanResponseHeaders(upstream.headers),
  });
});

function cleanResponseHeaders(source: Headers): Headers {
  const headers = new Headers(source);
  for (const name of HOP_BY_HOP_HEADERS) headers.delete(name);
  headers.delete("content-encoding");
  headers.delete("content-length");
  headers.delete("content-md5");
  headers.delete("etag");
  headers.delete("last-modified");
  return headers;
}

export default app;
