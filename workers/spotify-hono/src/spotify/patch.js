import { classifySpotifyPath } from "./endpoint.js";
import { patchSpotifyProto } from "./proto.js";
import { stripHomeAds } from "./strip/home.js";
import { stripScrollAds } from "./strip/scroll.js";
import { stripSearchAds } from "./strip/search.js";

export function patchSpotifyResponse({
  path,
  headers,
  body,
  fullUrl = "",
  hidePodcastRecommendations = false,
}) {
  const endpoint = classifySpotifyPath(path);
  if (!endpoint) {
    return { body, changed: false, kind: null, reason: "unsupported-path" };
  }

  if (endpoint.family === "proto") {
    const result = patchSpotifyProto({ kind: endpoint.kind, headers, body });
    return {
      body: result.body,
      changed: result.changed,
      kind: endpoint.kind,
      reason: result.reason,
      stats: result.stats,
    };
  }

  try {
    if (endpoint.family === "search-ads") {
      const output = stripSearchAds(body);
      return { body: output ?? body, changed: output !== null, kind: endpoint.kind };
    }
    if (endpoint.family === "home-ads") {
      const output = stripHomeAds(body, { url: fullUrl, hidePodcastRecommendations });
      return { body: output ?? body, changed: output !== null, kind: endpoint.kind };
    }
    const output = stripScrollAds(body);
    return { body: output ?? body, changed: output !== null, kind: endpoint.kind };
  } catch (error) {
    return {
      body,
      changed: false,
      kind: endpoint.kind,
      reason: "parse-error:" + (error && error.message ? error.message : String(error)),
    };
  }
}
