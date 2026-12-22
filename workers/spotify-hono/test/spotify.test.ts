import { readFileSync } from "node:fs";

import { afterEach, describe, expect, it, vi } from "vitest";

import app from "../src/index.ts";
import sharedApp, { app as namedSharedApp } from "../src/hono.js";
import { patchSpotifyResponse } from "../src/spotify/patch.js";
import { stripHomeAds } from "../src/spotify/strip/home.js";
import { stripScrollAds } from "../src/spotify/strip/scroll.js";
import { stripSearchAds } from "../src/spotify/strip/search.js";

const encoder = new TextEncoder();

function varint(value: number): number[] {
  const output: number[] = [];
  let remaining = value;
  while (remaining >= 0x80) {
    output.push((remaining % 0x80) | 0x80);
    remaining = Math.floor(remaining / 0x80);
  }
  output.push(remaining);
  return output;
}

function concat(...parts: Uint8Array[]): Uint8Array {
  const length = parts.reduce((total, part) => total + part.length, 0);
  const output = new Uint8Array(length);
  let offset = 0;
  for (const part of parts) {
    output.set(part, offset);
    offset += part.length;
  }
  return output;
}

function ld(fieldNumber: number, payload: Uint8Array): Uint8Array {
  return concat(
    new Uint8Array(varint(fieldNumber * 8 + 2)),
    new Uint8Array(varint(payload.length)),
    payload,
  );
}

function varintField(fieldNumber: number, value: number): Uint8Array {
  return new Uint8Array([...varint(fieldNumber * 8), ...varint(value)]);
}

function str(fieldNumber: number, value: string): Uint8Array {
  return ld(fieldNumber, encoder.encode(value));
}

function readVarint(bytes: Uint8Array, start: number): [number, number] {
  let value = 0;
  let multiplier = 1;
  let position = start;
  while (true) {
    const byte = bytes[position++];
    value += (byte & 0x7f) * multiplier;
    if ((byte & 0x80) === 0) return [value, position];
    multiplier *= 128;
  }
}

type Field = { number: number; wire: number; value?: number; payload?: Uint8Array };

function fields(bytes: Uint8Array): Field[] {
  const output: Field[] = [];
  let position = 0;
  while (position < bytes.length) {
    const [key, afterKey] = readVarint(bytes, position);
    const fieldNumber = Math.floor(key / 8);
    const wire = key % 8;
    position = afterKey;
    if (wire === 0) {
      const [value, afterValue] = readVarint(bytes, position);
      output.push({ number: fieldNumber, wire, value });
      position = afterValue;
    } else if (wire === 2) {
      const [length, afterLength] = readVarint(bytes, position);
      output.push({
        number: fieldNumber,
        wire,
        payload: bytes.subarray(afterLength, afterLength + length),
      });
      position = afterLength + length;
    } else {
      throw new Error(`unsupported test wire type ${wire}`);
    }
  }
  return output;
}

function attribute(key: string, value: boolean | string): Uint8Array {
  const valueField = typeof value === "boolean" ? varintField(2, value ? 1 : 0) : str(4, value);
  return ld(1, concat(str(1, key), ld(2, valueField)));
}

function decodeAttributes(bytes: Uint8Array): Record<string, boolean | string> {
  const output: Record<string, boolean | string> = {};
  for (const entry of fields(bytes).filter((field) => field.number === 1 && field.wire === 2)) {
    const entryFields = fields(entry.payload!);
    const key = new TextDecoder().decode(
      entryFields.find((field) => field.number === 1 && field.wire === 2)!.payload,
    );
    const value = entryFields.find((field) => field.number === 2 && field.wire === 2)!.payload!;
    const valueFields = fields(value);
    const boolField = valueFields.find((field) => field.number === 2 && field.wire === 0);
    const stringField = valueFields.find((field) => field.number === 4 && field.wire === 2);
    output[key] = boolField ? boolField.value === 1 : new TextDecoder().decode(stringField!.payload);
  }
  return output;
}

function assigned(scope: string, name: string, value: boolean): Uint8Array {
  const identity = ld(1, concat(str(1, scope), str(2, name)));
  const valueField = ld(3, value ? varintField(1, 1) : new Uint8Array());
  return concat(ld(3, concat(identity, valueField)));
}

function freeAttributes(): Uint8Array {
  return concat(
    attribute("type", "free"),
    attribute("ads", true),
    attribute("catalogue", "free"),
    attribute("streaming", false),
    attribute("streaming-rules", "blocked"),
    attribute("unknown-attribute", "keep-me"),
  );
}

function configuration(): Uint8Array {
  return concat(
    str(1, "server-assignment"),
    varintField(2, 1762000000000),
    assigned("ios-feature-adsbase", "enable_audio_ads", true),
    varintField(4, 777),
  );
}

function customizeMessage(): Uint8Array {
  const resolveResponse = ld(1, configuration());
  const ucs = concat(ld(1, resolveResponse), ld(3, freeAttributes()));
  return ld(1, ucs);
}

describe("Spotify protobuf patches", () => {
  it("sets streaming=true and the expected Premium account attributes", () => {
    const result = patchSpotifyResponse({
      path: "nebula/v1/configuration/attributes",
      headers: { "User-Agent": "Spotify/9.1.98 iOS/26.1" },
      body: freeAttributes(),
    });

    expect(result.changed).toBe(true);
    const attributes = decodeAttributes(result.body);
    expect(attributes.streaming).toBe(true);
    expect(attributes.ads).toBe(false);
    expect(attributes.type).toBe("premium");
    expect(attributes["player-license"]).toBe("premium");
    expect(attributes["streaming-rules"]).toBe("");
    expect(attributes["unknown-attribute"]).toBe("keep-me");
  });

  it("patches customize responses while preserving unknown outer fields", () => {
    const customize = concat(customizeMessage(), ld(6, encoder.encode("keep-unknown")));
    const result = patchSpotifyResponse({
      path: "user-customization-service/v1/customize",
      headers: { "spotify-app-version": "9.1.98" },
      body: customize,
    });

    expect(result.changed).toBe(true);
    expect(result.kind).toBe("customize");
    expect(fields(result.body).some((field) => field.number === 6)).toBe(true);

    const ucs = fields(result.body).find((field) => field.number === 1)!.payload!;
    const patchedAttributes = fields(ucs).find((field) => field.number === 3)!.payload!;
    expect(decodeAttributes(patchedAttributes).streaming).toBe(true);
  });

  it("patches bootstrap account attributes through the nested wrapper", () => {
    const customize = customizeMessage();
    const success = ld(1, customize);
    const wrapper = ld(1, success);
    const bootstrap = ld(2, wrapper);
    const result = patchSpotifyResponse({
      path: "bootstrap/v1/bootstrap",
      headers: { "User-Agent": "Spotify/9.1.98 iOS/26.1" },
      body: bootstrap,
    });

    expect(result.changed).toBe(true);
    expect(result.kind).toBe("bootstrap");
    const patchedWrapper = fields(result.body).find((field) => field.number === 2)!.payload!;
    const patchedSuccess = fields(patchedWrapper).find((field) => field.number === 1)!.payload!;
    const patchedCustomize = fields(patchedSuccess).find((field) => field.number === 1)!.payload!;
    const ucs = fields(patchedCustomize).find((field) => field.number === 1)!.payload!;
    const patchedAttributes = fields(ucs).find((field) => field.number === 3)!.payload!;
    expect(decodeAttributes(patchedAttributes).streaming).toBe(true);
  });

  it("accepts remote-config-resolver configuration wrapped in field 1", () => {
    const body = ld(1, configuration());
    const result = patchSpotifyResponse({
      path: "remote-config-resolver/v3/configuration",
      headers: { "spotify-app-version": "9.1.98" },
      body,
    });
    expect(result.changed).toBe(true);
    expect(result.kind).toBe("configuration");
    expect(result.reason).toBeNull();
  });

  it("passes an unknown attributes layout through unchanged", () => {
    const body = encoder.encode("not-protobuf");
    const result = patchSpotifyResponse({
      path: "nebula/v1/configuration/attributes",
      headers: {},
      body,
    });
    expect(result.changed).toBe(false);
    expect(result.reason).toBe("unknown-attributes-layout");
    expect(Array.from(result.body)).toEqual(Array.from(body));
  });
});

describe("Spotify feed ad stripping", () => {
  it("drops Home brand and legacy ad sections but keeps normal sections", () => {
    const section = (id: string, name: string, contentField: number, content: Uint8Array) =>
      ld(1, concat(ld(1, str(1, `spotify:section:${id}|${name}`)), ld(contentField, content)));
    const shelf = concat(str(1, "Fixture shelf"), str(2, "spotify:playlist:fixture"));
    const normal = section("s1", "shortcuts", 2, shelf);
    const brandAd = section("s2", "brand-ad", 20, encoder.encode("ad"));
    const legacyAd = section("s3", "home-promo", 21, shelf);
    const expected = ld(1, concat(normal));
    const input = ld(1, concat(normal, brandAd, legacyAd));

    const output = stripHomeAds(input, { url: "https://spclient.wg.spotify.com/casita/v1/home/default" });
    expect(output).not.toBeNull();
    expect(Array.from(output!)).toEqual(Array.from(expected));
  });

  it("drops a sponsored search section", () => {
    const section = (id: string, contentField: number, content: Uint8Array) =>
      ld(1, concat(str(1, `spotify:section:${id}`), ld(contentField, content)));
    const tiles = concat(str(2, "spotify:genre:music"), str(2, "spotify:genre:podcasts"));
    const tracking = ld(
      7,
      concat(str(1, "viewed"), ld(2, str(1, "https://aet.spotify.com/v2/t?p=fixture"))),
    );
    const sponsored = concat(
      ld(1, ld(2, concat(str(1, "Trending"), str(2, "Sponsored recommendation")))),
      ld(2, str(1, "spotify:album:fixture")),
      ld(3, concat(str(4, "promotion-browse"), tracking)),
    );
    const first = section("first", 2, tiles);
    const last = section("last", 2, concat(tiles, tiles));
    const input = concat(ld(1, concat(first, section("sponsored", 7, sponsored), last)));
    const expected = concat(ld(1, concat(first, last)));

    const output = stripSearchAds(input);
    expect(output).not.toBeNull();
    expect(Array.from(output!)).toEqual(Array.from(expected));
  });

  it("renames the scroll ad field without dropping surrounding bytes", () => {
    const input = concat(ld(30, encoder.encode("ad")), ld(1, str(1, "keep")));
    const expected = concat(ld(1000, encoder.encode("ad")), ld(1, str(1, "keep")));
    const output = stripScrollAds(input);
    expect(output).not.toBeNull();
    expect(Array.from(output!)).toEqual(Array.from(expected));
  });
});

describe("Hono Worker proxy", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("uses the shared Hono app as the Cloudflare Workers default export", () => {
    expect(app).toBe(sharedApp);
    expect(namedSharedApp).toBe(sharedApp);
  });

  it("forwards Spotify credentials and patches nebula attributes", async () => {
    const fetchMock = vi.fn(async () => {
      return new Response(freeAttributes() as unknown as BodyInit, {
        status: 200,
        headers: {
          "content-type": "application/x-protobuf",
          "content-length": "999",
          etag: "\"old-entity\"",
        },
      });
    });
    vi.stubGlobal("fetch", fetchMock);

    const response = await app.request(
      "https://worker.test/spclient.wg.spotify.com/nebula/v1/configuration/attributes?timezone=UTC",
      {
        headers: {
          authorization: "Bearer test-token",
          "client-token": "test-client-token",
          "if-none-match": "\"cached\"",
          "if-modified-since": "Tue, 22 Dec 2026 00:00:00 GMT",
          "user-agent": "Spotify/9.1.98 iOS/26.1",
        },
      },
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [upstreamUrl, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(upstreamUrl).toBe(
      "https://spclient.wg.spotify.com/nebula/v1/configuration/attributes?timezone=UTC",
    );
    const forwardedHeaders = new Headers(init.headers);
    expect(forwardedHeaders.get("authorization")).toBe("Bearer test-token");
    expect(forwardedHeaders.get("client-token")).toBe("test-client-token");
    expect(forwardedHeaders.get("if-none-match")).toBeNull();
    expect(forwardedHeaders.get("if-modified-since")).toBeNull();
    expect(forwardedHeaders.get("accept-encoding")).toBe("identity");

    expect(response.status).toBe(200);
    expect(response.headers.get("content-encoding")).toBeNull();
    expect(response.headers.get("content-length")).toBeNull();
    expect(response.headers.get("etag")).toBeNull();
    expect(decodeAttributes(new Uint8Array(await response.arrayBuffer())).streaming).toBe(true);
  });

  it("passes an unexpectedly compressed response through without corrupting it", async () => {
    const encoded = new Uint8Array([0x1f, 0x8b, 0x08, 0x00, 0x01, 0x02, 0x03]);
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        return new Response(encoded as unknown as BodyInit, {
          status: 200,
          headers: { "content-encoding": "gzip" },
        });
      }),
    );

    const response = await app.request(
      "https://worker.test/spclient.wg.spotify.com/nebula/v1/configuration/attributes",
    );

    expect(response.headers.get("content-encoding")).toBe("gzip");
    expect(Array.from(new Uint8Array(await response.arrayBuffer()))).toEqual(Array.from(encoded));
  });

  it("refuses open-proxy and unsupported Spotify paths", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const openProxy = await app.request("https://worker.test/example.com/");
    expect(openProxy.status).toBe(400);

    const unsupported = await app.request(
      "https://worker.test/spclient.wg.spotify.com/playlist/v2/list",
    );
    expect(unsupported.status).toBe(404);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("Stash override", () => {
  const override = readFileSync(
    new URL("../../../stoverride/Spotify.stoverride", import.meta.url),
    "utf8",
  );
  const rewriteLines = override
    .split(/\r?\n/)
    .filter((line) => /^\s+- \^https:/.test(line));

  it("contains the ad reject rule and the Worker rewrite rule", () => {
    expect(rewriteLines).toHaveLength(2);
    expect(rewriteLines[0]).toContain("reject-200");
    expect(rewriteLines[1]).toContain("spotify.friends545-eye.workers.dev");
  });

  it("rewrites a representative protobuf route and preserves its query string", () => {
    const body = rewriteLines[1].trim().slice(2);
    const splitAt = body.indexOf(" ");
    const pattern = new RegExp(body.slice(0, splitAt));
    const replacement = body.slice(splitAt + 1).replace(/\s+transparent$/, "").trim();
    const coveredPaths = [
      "bootstrap/v1/bootstrap",
      "user-customization-service/v1/customize",
      "nebula/v1/configuration/attributes",
      "remote-config-resolver/v3/configuration",
      "browsita/v1/browse",
      "casita/v1/feeds",
      "casita/v1/home/default",
      "scrollsita/v1/scroll/spotify:track:4uLU6hMCjMI75M1A2tKUQC",
    ];
    for (const path of coveredPaths) {
      expect(pattern.test(`https://spclient.wg.spotify.com/${path}`)).toBe(true);
    }
    const source =
      "https://spclient.wg.spotify.com/nebula/v1/configuration/attributes?timezone=UTC";
    expect(source.replace(pattern, replacement)).toBe(
      "https://spotify.friends545-eye.workers.dev/spclient.wg.spotify.com/nebula/v1/configuration/attributes?timezone=UTC",
    );
  });
});
