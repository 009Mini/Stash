import { detectSpotifyProtoKind } from "./proto.js";

export const SPOTIFY_HOST_PATTERN = /^(?:spclient\.wg\.spotify\.com|[a-z0-9-]+-spclient\.spotify\.com)$/i;

export function classifySpotifyPath(path) {
  const protoKind = detectSpotifyProtoKind(path);
  if (protoKind) return { family: "proto", kind: protoKind };
  if (/^browsita\/v\d+\/browse$/.test(path)) return { family: "search-ads", kind: "search-ads" };
  if (/^casita\/v\d+\/(?:feeds|home\/default)$/.test(path)) return { family: "home-ads", kind: "home-ads" };
  if (/^scrollsita\/v\d+\/scroll\/spotify:track:[^/]+$/.test(path)) {
    return { family: "scroll-ads", kind: "scroll-ads" };
  }
  return null;
}
