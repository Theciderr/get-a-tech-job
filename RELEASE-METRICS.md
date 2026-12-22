# V10 release measurements

Measured directly against the generated release artifacts with Node. The gzip figures estimate size using local gzip level 9, not live gateway bytes or timings.

| Artifact | Raw bytes | Local gzip estimate (bytes) |
| --- | ---: | ---: |
| Standalone HTML | 933,580 | 357,071 |
| HTML response from Worker | 933,579 | 357,067 |
| Worker module on disk | 974,411 | 363,303 |
| Designer review HTML | 1,257,708 | 510,778 |

## Verified locally

- The standalone document embeds its executable code, styles, fonts, and visual assets; startup rendered in a fresh no-network browser-script harness without a fetch. The designer review embeds the exact same offline document in a sandboxed iframe. No packages were installed.
- The hosted document switches on account sync explicitly. Its headers restrict outbound connects to same origin, block form submission and object embedding, suppress referrers, and mark the response private/no-store. The offline file has no HTTP response headers; its protection is that account networking is explicitly disabled, not a claim of identical CSP.
- 70 authored reference entries (46 distinct URLs) in the curriculum and documented case datasets use HTTPS with no user info. This checks scheme and format, not remote liveness.
- The compiled Worker rejects anonymous progress access; a synthetic authenticated response is private/no-store, without CORS permission or the original identity string. Synthetic learner records do not appear in the hosted homepage. Live authentication and gateway behavior are not established by this local test.
- The API rejects progress requests larger than 524,288 bytes (512 KiB), including JSON envelope overhead. The standalone validator bounds the serialized progress itself. This is a progress request cap, not a Worker download/package limit, D1 quota, or measured capacity. No load or latency testing was performed.

Reproduce after building: `python3 build.py && node release-metrics.mjs`. Regenerate this report with `node release-metrics.mjs --markdown > RELEASE-METRICS.md`.
