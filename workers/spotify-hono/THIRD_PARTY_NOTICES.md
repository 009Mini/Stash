# Third-party notices

## loon-plugins Spotify response patchers

- Project: `https://github.com/devchristian1337/loon-plugins`
- Commit reviewed locally: `b887f0db834cd91412dfbc69f7e09ff1f1a0bc1c`
- License: MIT
- Local license copy: `LICENSE.devchristian1337`
- Upstream snapshot: `vendor/loon-plugins/`

The following source files were adapted for a Cloudflare Workers/Hono runtime:

- `src/Spotify/proto.js`
  - Removed Loon `$request`, `$response` and `$done` runtime dependencies.
  - Exported a typed call interface for the Worker.
  - Added `streaming=true` based on the captured old Worker response.
  - Kept the upstream Premium configuration snapshots and protobuf rules.
- `Scripts/Spotify/spot-NoHomeAd.js`
- `Scripts/Spotify/spot-NoSearchAd.js`
- `Scripts/Spotify/spot-NoScrollAd.js`
  - Removed Loon runtime wrappers and exported pure byte-array transform functions.

The Hono proxy, route allowlist, header handling, response safety checks, tests and Stash override
are original to this local review project.
