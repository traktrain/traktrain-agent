---
name: traktrain-video-templates
description: Author, validate, preview, and publish universal programmable HTML/CSS/JS/WebGL2 audio-reactive music video templates for Traktrain Video Studio (Create Music Videos) using window.REXPORT and Traktrain MCP.
---

# Traktrain Video Studio — Programmable Templates Guide (`window.REXPORT` v1)

Build completely arbitrary audio-reactive music videos for Traktrain Video Studio (Create Music Videos) using Canvas2D, WebGL2 / GLSL shaders, custom fonts from any HTTPS URL, up to 10 synchronized videos, or freeform HTML + CSS layouts.

When speaking to users, always call this product **Traktrain Video Studio** or **Create Music Videos** (never "rExport").

Every template is a single portable JSON bundle (`ProgrammableTemplateBundle`, `schemaVersion: 1`, max 256 KB) that executes deterministically inside Traktrain's zero-trust browser preview sandbox and server headless renderer.

---

## 1. Exact Bundle Schema (`schemaVersion: 1`)

```ts
interface ProgrammableTemplateBundle {
  schemaVersion: 1;
  name: string;                        // 1..100 chars
  description?: string;                // optional, max 500 chars
  renderMode: "canvas" | "dom";        // Automatically "dom" when html is non-empty, "canvas" otherwise; unified stage always runs Canvas + HTML + CSS together!
  html?: string;                       // Always mounted in #rexport-root over #rexport-canvas; auto-interpolates {{title}} and {{paramKey}} tokens
  css?: string;                        // Always injected into #rexport-user-style
  code: string;                        // JS calling window.REXPORT.register({ init, render }) with both ctx.canvas and ctx.root
  externalAssets?: {
    fonts?: Array<{                    // max 8; any https:// .woff2/.ttf/.otf or Google Fonts CSS URL
      family: string;
      url: string;
      weight?: string;
      style?: string;
    }>;
    images?: Array<{                   // max 16
      id: string;
      source: "url" | `recent:${number}`;
      url?: string;                    // required when source === "url" (https:// only)
    }>;
    videos?: Array<{                   // max 10
      id: string;
      source: "primary" | `recent:${number}` | "url";
      url?: string;                    // required when source === "url" (https:// only)
    }>;
  };
  params?: Record<
    string,
    (
      | { type: "number"; label: string; min: number; max: number; step?: number; default: number }
      | { type: "color"; label: string; default: string }       // #RRGGBB
      | { type: "string"; label: string; default: string }      // supports {{title}}, {{artist}}, {{bpm}}, {{genre}}, {{hook}}, {{url}}, {{tags}}; Studio prefills live track values while keeping the saved default token reusable
      | { type: "boolean"; label: string; default: boolean }    // renders a clean toggle switch
      | { type: "select"; label: string; options: Array<string | { value: string; label: string }>; default: string; display?: "segmented" | "dropdown" } // renders <Segmented> (2-4 short options) or <SelectField> dropdown
      | { type: "media"; label: string; mediaKind?: "any" | "image" | "video"; aspectRatio?: number | "1:1" | "16:9" | "9:16" | "4:3" | "3:4" | "4:5"; default?: null | "cover" | "primary" | `recent:${number}` | `https://${string}` }
    ) & {
      tab?: string;                                             // Recommended for 5+ params: group into 2-4 tabs ("Cover & BG", "Visualizer", "Text") matching built-in Cover Stage UI
      section?: string;                                         // Optional 2nd-level sub-tabs inside a tab (e.g. "Track Cover" | "Room & Light") when mixing a media crop slot with 3+ scene controls
      when?: { param: string; equals?: string | number | boolean | null; notEquals?: string | number | boolean | null; in?: Array<string | number | boolean | null> }; // Conditional visibility
    }
  >;
}
```

### Customization UI Standard (Cover Stage Pattern — RECOMMENDED)
- **Organize 5+ params into 2–3 tabs via `tab` (and optional `section` sub-tabs):** default to `"Cover & BG"` (with `section: "Track Cover"` for the media crop slot and `section: "Background"` / `"Room & Light"` for scene controls when both exist), `"Visualizer"` (audio-reactive style, motion/spin, reactivity), and `"Text"` (title/artist `"{{title}}"` / `"{{artist}}"`, size, color, offset). Templates with 2+ distinct `tab` values automatically get the native Cover Stage tab bar and calm single-column layout in Studio.
- **Never encode discrete modes or booleans as `number` sliders:** use `type: "select"` (rendered as `<Segmented>` pills for 2–4 options or a dropdown for 5+) instead of `"Layout (0 center / 1 left / 2 right)"`, and `type: "boolean"` instead of `"Cover BG (0 off / 1 on)"`.
- **Hide irrelevant sub-controls with `when`:** e.g. attach `when: { param: "bgMode", in: ["cover", "media"] }` to `backdropBlur` and `backdropDim` so they only appear when a background image/cover is active.

### Hard Sandbox Rules (CRITICAL)
- **Zero network inside the sandbox** (`connect-src 'none'` in browser, `--network=none` on server). NEVER call `fetch()`, `XMLHttpRequest`, `eval()`, `new Function()`, `localStorage`, `document.cookie`, or load remote `<img>` / `@import` URLs inside template code or CSS.
- **Declare all external fonts, images, and videos in `externalAssets`, or expose user-swappable media slots via `params.<key>: { type: "media", mediaKind: "any" | "image" | "video" }`.** The trusted host fetches them via Traktrain's SSRF-hardened proxy and injects them before `init()`:
  - Fonts are pre-loaded into `document.fonts` via `new FontFace(family, arrayBuffer)` — use `font-family: "YourFamily"` directly in Canvas2D or CSS.
  - Images appear in `state.media.images[id]`.
  - Videos appear in `state.media.videos[i].source` (standard `CanvasImageSource` usable with both `ctx.drawImage(video.source, ...)` and `gl.texImage2D(..., video.source)`).
  - Media params appear in BOTH `state.media.params.<key>` and `state.params.<key>` as `{ kind: "image" | "video", source, url, width, height, duration, currentTime, crop: { offsetX, offsetY, zoom } } | null`. `crop` holds non-destructive placement values (`offsetX` in `[-1, 1]` default `0`, `offsetY` in `[-1, 1]` default `0`, `zoom` in `[1, 3]` default `1`). Optional `aspectRatio` shapes the Studio crop frame (defaults to `1:1` square). **CRITICAL for Studio Zoom & Pan:** in Canvas 2D ALWAYS draw via `helpers.drawCoverFit(ctx, media.params.<key>, dx, dy, dw, dh)` (or pass `entry.crop` as the 7th arg) instead of raw `ctx.drawImage(entry.source, ...)`, AND include `crop.offsetX|crop.offsetY|crop.zoom` in any offscreen canvas or WebGL2 texture cache key so live zoom/reposition repaints immediately! In HTML templates, `<img data-rexport-media="<key>">` / `<video data-rexport-media="<key>">` applies crop automatically.
  - WebGL2 cover-fit UV math with `crop`:
    ```glsl
    vec2 coverScale = (srcAspect > dstAspect)
      ? vec2(dstAspect / srcAspect, 1.0)
      : vec2(1.0, srcAspect / dstAspect);
    vec2 uvSpan = coverScale / max(1.0, crop.zoom);
    vec2 uvMin = 0.5 * (1.0 - uvSpan) * (1.0 + vec2(crop.offsetX, crop.offsetY));
    vec2 sampleUv = uvMin + dstUv * uvSpan;
    ```
- **GLSL ES 300 rule:** `#version 300 es` MUST start at line 1, column 0 (no leading newline or spaces). Use `in`/`out`, `texture()`, and `out vec4 fragColor;` — never legacy GLSL 100 `gl_FragColor`, `texture2D`, `attribute`, or `varying`.
- **Stay deterministic:** Do not rely on wall-clock timers (`setInterval`, `requestAnimationFrame`). Compute every visual purely from `state.frame`, `state.time`, `state.audio`, and `helpers.rng(seed)`.
- **Support both 16:9 (1920x1080) and 9:16 (1080x1920):** Read `state.width` and `state.height` dynamically on every `render(state)` call rather than hardcoding pixel coordinates.

### Core Creative Principle — Always Audio-Reactive
- Always give every video an unmistakable **audio-reactive** element synced to the beat: when loud hits, kicks, or drops happen in the song (`state.audio.onset`, `state.audio.bass`, `state.audio.rms`, `state.audio.beatPhase`), scenes shift, lights flash, shaders/materials surge, or objects/characters move smoothly in time with the music.
- Smooth raw audio spikes with an attack/release envelope (`env = Math.max(hit, env * decay)`) so beats feel punchy and musical instead of jittery, and never ship a purely static or time-only animation.

### 60fps `init()` vs `render()` Performance Rules (CRITICAL)
- **Pre-allocate GPU & JS resources once in `init()` — never inside `render(state)`:** Compile shaders (`helpers.compileProgram`), create VAOs/VBOs, FBOs, WebGL textures, and reusable typed arrays (`Float32Array`/`Uint8Array`) once in `init()`. Never call `gl.createProgram`, `gl.createShader`, `gl.createTexture`, `gl.createBuffer`, or `helpers.compileProgram` inside `render(state)`.
- **Never reallocate the canvas buffer in `render(state)`:** Do not assign `canvas.width = ...` or `canvas.height = ...` per frame (the sandbox manages canvas sizing automatically — just call `gl.viewport(0, 0, state.width, state.height)`). Push live `state.params.*` via lightweight `gl.uniform*` calls.
- **Avoid per-frame stalls and heavy GC:** Cap raymarching loops at `<= 48–64` steps (with early exit) and FBM noise at `<= 4–5` octaves; use half-resolution FBOs for heavy bloom/post-processing; avoid `gl.readPixels()`, per-frame `ctx.filter = "blur(...)"`, and DOM `innerHTML` rebuilds inside `render(state)`.

---

## 2. `window.REXPORT` Runtime SDK

```js
window.REXPORT.register({
  async init({ canvas, root, width, height, meta, media, params, fonts, helpers }) {
    // Runs once before frame 0. Compile WebGL programs, pre-sample particle grids, etc.
  },
  async render(state) {
    // Runs deterministically for every frame (0 .. state.totalFrames - 1).
    const { frame, totalFrames, time, duration, fps, width, height, progress, audio, meta, media, params, helpers } = state;
  },
});
```

### `state.audio` (Deterministic Raw Audio Frame)
| Field | Type | Range / Meaning |
| :--- | :--- | :--- |
| `audio.fft` | `Float32Array(128)` | 128 log-spaced frequency bins (20 Hz – 20 kHz), normalized `[0..1]` |
| `audio.waveform` | `Float32Array(256)` | 256 mono PCM waveform samples in `[-1..1]` |
| `audio.rms` | `number` | Overall RMS loudness `[0..1]` |
| `audio.peak` | `number` | Peak sample amplitude `[0..1]` |
| `audio.subBass` | `number` | 20–60 Hz energy `[0..1]` |
| `audio.bass` | `number` | 60–250 Hz energy `[0..1]` |
| `audio.lowMid` | `number` | 250–500 Hz energy `[0..1]` |
| `audio.mid` | `number` | 500–2000 Hz energy `[0..1]` |
| `audio.highMid` | `number` | 2–6 kHz energy `[0..1]` |
| `audio.treble` | `number` | 6–20 kHz energy `[0..1]` |
| `audio.onset` | `number` | Spectral-flux transient spike (kick/snare hits) `[0..1]` |
| `audio.bpm` | `number` | Track BPM |
| `audio.beatPhase` | `number` | Continuous phase `[0..1)` within current beat |
| `audio.beatIndex` | `number` | Integer beat counter |

### `window.REXPORT.helpers`
- `helpers.rng(seed)` -> deterministic Mulberry32 PRNG function returning `[0, 1)`
- `helpers.lerp(a, b, t)`, `helpers.clamp(v, min, max)`, `helpers.smoothstep(edge0, edge1, x)`
- `helpers.interpolate(value, inputRange, outputRange, opts?)` -> piecewise linear interpolation (clamped by default)
- `helpers.interpolateText(str, meta?, params?)` -> replaces `{{title}}`, `{{artist}}`, `{{bpm}}`, `{{genre}}`, `{{hook}}`, `{{url}}`, `{{tags}}` AND any declared `{{paramKey}}` from `params` (defaults to active track `meta` and `params`). Setting a string param's `default` to `"{{title}}"` or `"{{artist}} · {{bpm}} BPM"` automatically prefills the Studio customization text box with the active track's actual title, artist, BPM, etc. while keeping the saved template reusable across all tracks.
- `helpers.drawCoverFit(ctx, srcOrEntry, dx, dy, dw, dh, crop?)` -> draws any `ImageBitmap` / `HTMLImageElement` / `HTMLVideoElement` (or `media.params.<key>` entry) with `object-fit: cover` cropping; automatically honors normalized `crop: { offsetX, offsetY, zoom }` when attached to the media param entry or passed explicitly
- `helpers.compileProgram(gl, vertSrc, fragSrc)` -> compiles & links WebGL2/WebGL1 shader program with clear diagnostics
- `helpers.updateAudioTexture(gl, tex, audio)` -> uploads a **Shadertoy-compatible `512x2` texture** (row 0 `y=0.25` = FFT, row 1 `y=0.75` = waveform)

---

## 3. Traktrain MCP Authoring Workflow

When connected to Traktrain MCP (`https://traktrain.com/mcp/v1`), follow the recommended **`rexport_get_sdk_docs → rexport_programmable_template_validate → rexport_programmable_template_save → rexport_programmable_template_preview`** loop:

1. **Read focused SDK docs on demand:**
   - Call `rexport_get_sdk_docs({ section?: "all" | "workflow" | "lifecycle" | "performance" | "audio" | "helpers" | "params" | "assets" | "templates_vs_presets" })` whenever you need a quick reference for audio fields, helpers, GLSL ES 300, or 60fps performance rules.
   - Note: use `rexport_programmable_*` for custom HTML/CSS/JS/WebGL2 templates (not `rexport_templates_manage`, which is for built-in caption/visual presets).
2. **Inspect existing media & templates (compact by default):**
   - Call `rexport_media_manage({ action: "recent_list" })` to get the creator's uploaded clips (`recent:<id>` IDs for split-screen / background videos).
   - Call `rexport_programmable_templates_list()` to browse private and community templates. Multi-template list responses default to **`includeSource: false`** (returning compact metadata, `params`, and byte sizes without huge source blobs). Pass `{ templateId: <id> }` (or `{ id: <id> }`) to fetch a single template's full source code (`includeSource: true` by default), or pass `{ includeSource: true }` explicitly on list calls.
3. **Validate BEFORE saving:**
   - Call `rexport_programmable_template_validate({ bundle })` to run the static pre-save linter. It catches JS syntax errors (with exact line/column), missing `window.REXPORT.register` / `render`, GLSL ES 300 issues (leading whitespace before `#version 300 es`, legacy `gl_FragColor` / `texture2D` / `attribute` / `varying`, unbalanced braces), invalid params, blocked sandbox APIs, SSRF asset URLs, >256 KB bundles, ignored media crop warnings (`MEDIA_PARAM_CROP_IGNORED`), and non-blocking 60fps performance warnings.
4. **Create, update, or fork a programmable template:**
   - Call `rexport_programmable_template_save({ action: "create" | "update" | "fork" | "delete", ... })` — returns compact metadata (`includeSource: false` by default; pass `includeSource: true` to echo full source), attaches validation diagnostics, and automatically live-reloads the user's open Video Studio tab.
5. **Inspect live browser preview:**
   - Call `rexport_programmable_template_preview({ templateId, waitForFreshSeconds? })` to receive an instant live JPEG/WebP screenshot + rolling FPS + WebGL2 renderer + any runtime JS/GLSL `sandboxError` or `consoleErrors` captured from the user's open Studio tab (waits up to 8s by default, configurable 0–12s, zero server GPU load). Fix any issue → validate → save → preview again.
6. **Render or publish with the template:**
   - Call `rexport_create_delivery({ trackId, visualSourceType: "programmable", programmableTemplateId: template.id, programmableParams: { ... }, exportFormats: ["9:16"], destinations: [...] })`.
   - Poll `rexport_list_deliveries()` for render progress and download links.

---

## 4. Quick Starter Snippet (WebGL2 Shadertoy Texture)

```js
window.REXPORT.register({
  init({ canvas, helpers }) {
    this.gl = canvas.getContext("webgl2");
    this.audioTex = this.gl.createTexture();
    // compile shader with helpers.compileProgram(gl, vs, fs)
  },
  render({ audio, width, height, helpers }) {
    const gl = this.gl;
    gl.viewport(0, 0, width, height);
    helpers.updateAudioTexture(gl, this.audioTex, audio);
    // sample texture(uAudio, vec2(uv.x, 0.25)).r for FFT, y=0.75 for waveform
  },
});
```
