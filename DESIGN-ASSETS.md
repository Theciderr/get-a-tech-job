# Fieldwork engineering visual kit

Warm paper is the drawing surface; aubergine is the annotation and structure; chartreuse marks connections and decisions. The grid and notched corner echo an engineering notebook and signal reusable plate sizes. This is original geometric artwork, not a font or imported/stock icon set.

| ID | Pictogram | Read it as |
|---|---|---|
| `backend` | Request card, turn in the route, database cylinder | Store a product change after handling a request |
| `fde` | Two couplers, two partner ports, shared crossover | Integrate and hand off across a boundary |
| `ai` | Layered tensors, routed signal, added evaluation cell | Compare an output and score it |
| `data` | Three source tables, merge node, curated table | Define lineage and consolidate sources |
| `platform` | Instrument panel, waveform, health marker | Observe and recover a release |
| `security` | Perimeter, permissions gate, confirmation mark | Verify a protective boundary |
| `embedded` | Pinned package, signal trace, external test point | Connect software to a physical signal |

## Mount

Load `visuals.js` before application rendering. It sets `window.FieldVisuals`.

- `FieldVisuals.icon(id, 24)`: direct SVG linework, decorative. Useful beside a text title.
- `FieldVisuals.badge(id)`: 48px engraved badge, decorative, intended to replace letter avatars without displacing the real path name.
- `FieldVisuals.plate()`: proportional, capped-height plate of input → check → evidence with a retest return path. Treat it as a visual companion, not a second live demo. Move it below the primary action or hide it on the narrowest phone widths if layout needs the room.
- `FieldVisuals.plate({decorative:false})`: use only when the flow itself conveys information not given in nearby prose; includes title and description. No repeated aria-label or inline focus target.

Optional CSS tokens: `--fv-ink` (default #332138, connect to the app’s strongest text), `--fv-accent` (#c9ed57), `--fv-paper` (#f5ede1), and `--fv-grid` (#c6b8bc). Ensure ink remains legible on the paper token. Color is not a sole signal: geometry, arrows, and text convey relationships. Every badge has the same footprint and stroke family. Sizes clamp to 12–128px.

## Exercise checks

Use the visual kit next to real app content at 320px and wide desktop widths. Confirm card title wrapping and CTA priority, seven different icon silhouettes, no clipping, no new accessibility stops, and no duplicate accessible naming. Print with no background colors; the ink linework and sequence should remain legible. The plate contains no live values, external imagery, animations, or implied measured performance. Unknown IDs display a neutral drafting diagram; arbitrary content is never interpolated into the markup.
