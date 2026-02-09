# Plan 001: v1.0 Release

**Status:** `draft`
**Branch:** `plan/001-v1-release`
**Created:** 2026-02-09
**Updated:** 2026-02-09

## Goal

Prepare `yamaha-remote-control-api` for a v1.0 public release: proper licensing, developer-facing consumption docs, and working sample applications for two target platforms (GJS, Node.js).

## Context / Why

The package was extracted from `gnome-yamaha-avr` (plan 001 in that repo) and works internally, but isn't ready for external developers:

1. **No license file.** Need to decide and add one.
2. **README lacks "how to consume" docs.** Developers need copy-paste transport implementations and working examples for Node.js, GJS, and browser.
3. **Sample app is GJS-only.** Needs splitting into platform-agnostic core + platform hosts.

### What's done (plan 002, merged)
- `.github/` scaffolding (SCRATCHPAD, instructions, plans)
- Sample app fixed and working: transport, imports, MainLoop — confirmed with real receiver

---

## Subtasks

### 001a: Add LICENSE file _(junior task)_
**Model:** Sonnet, Haiku, or any fast model
**Depends on:** User decision on license type (see below)
**Branch from:** `master`

**Task:**
1. User will tell you which license to use (one of: `MIT`, `GPL-3.0`, `LGPL-3.0`)
2. Create a `LICENSE` file in the repo root with the full standard license text for that license. Use the year `2026` and author `Anders Ulveseth`.
3. Add `"license": "<SPDX-ID>"` field to `package.json` (e.g. `"license": "MIT"`)
4. Add a one-line license reference to the top of `README.md`, right after the first heading: `Licensed under <LICENSE-NAME>. See [LICENSE](LICENSE).`

**Verify:**
- `cat LICENSE` shows full license text
- `node -e "console.log(require('./package.json').license)"` prints the SPDX identifier
- `head -5 README.md` shows the license line
- `npm run build` still passes

Iterate until all checks pass.

---

### 001b: README quick start / consumption docs _(senior task)_
**Model:** Opus (needs domain knowledge of XmlTransport pattern, GJS Soup, and the API)
**Depends on:** 001a (license in README)
**Branch from:** result of 001a

**Task:**
Add a "Quick Start" section to `README.md` with three subsections showing how to use this library in different environments. Each subsection must include a complete, copy-paste transport implementation and a minimal usage example.

The key reference files:
- `src/transport.ts` — the `XmlTransport` interface (`postXml(xmlBody: string): Promise<string>`)
- `src/index.ts` — public exports
- `examples/yamaha-api-sample.ts` — working GJS Soup transport (lines 25-54)
- `../gnome-yamaha-avr/src/soupTransport.ts` — production GJS transport

Subsections:
1. **Node.js (18+)** — transport using global `fetch`. Show install, transport implementation, `createYamahaReceiverApi(transport)`, call `api.get.status()`, print result.
2. **GJS** — transport using `Soup.Session` + `GLib.MainLoop`. Show transport implementation, create API, call status. Note the MainLoop requirement for async.
3. **Browser** — transport using `fetch`. Same as Node but note CORS (receiver doesn't send CORS headers, so this only works if proxied or same-origin). Keep it brief.

Each example must be a **complete runnable script** — not a fragment. A developer should be able to copy it into a file and run it.

Move the existing "Consuming this package" install methods table to live within or just before this section.

**Verify:**
- Create a temp file with the Node.js example, run it: `node /tmp/test-yamaha.mjs` — should print receiver status JSON (requires receiver on network)
- README renders properly (no broken markdown)
- `npm run build` still passes

---

### 001c: Refactor sample — extract platform-agnostic core _(senior task)_
**Model:** Opus (architectural refactor, GJS + Node cross-platform IO patterns)
**Depends on:** 001b (README done so we know the transport patterns)
**Branch from:** result of 001b

**Task:**
Split `examples/yamaha-api-sample.ts` into three files:

1. **`examples/sample-core.ts`** — all platform-agnostic logic:
   - Menu rendering (`navigateMenu()`)
   - Object traversal helpers (`isFunction`, `isObject`, `getKeys`)
   - Exports `runSample(api: YamahaApiCore, io: SampleIO): Promise<void>`
   - The `SampleIO` interface: `{ readLine(): string; print(msg: string): void; exit(code: number): void }`
   - **NO imports from `gi://`, `node:`, or any platform API**

2. **`examples/host-gjs.ts`** — GJS host:
   - Shebang: `#!/usr/bin/env -S gjs -m`
   - Creates Soup transport (move from current sample)
   - Creates stdin reader (move from current sample)
   - Implements `SampleIO` using `console.log` + `readln()` + `loop.quit()`
   - Creates API, calls `runSample(api, io)`
   - Runs `GLib.MainLoop`

3. **`examples/host-node.ts`** — Node.js host:
   - Shebang: `#!/usr/bin/env node`
   - Creates fetch transport (same pattern as README quick start)
   - Implements `SampleIO` using `process.stdout.write` + `readlineSync` (or Node's `readline` with synchronous wrapper)
   - Creates API, calls `runSample(api, io)`

**Key constraint for Node host:** The current sample uses **synchronous** `readln()`. GJS Gio can do synchronous stdin reads. Node's `readline` is async. Options:
- Use `readline-sync` npm package (adds a dep to examples only, not to the lib)
- Use `readFileSync(0)` trick for synchronous stdin on Node
- Restructure the IO adapter to be async: `readLine(): Promise<string>` — cleanest but requires touching sample-core

Recommend the async IO approach — it's the right design for cross-platform.

4. Delete `examples/yamaha-api-sample.ts` and `examples/yamaha-api-sample.js`
5. Add a `tsconfig.examples.json` if needed, or a build script that compiles examples

**Verify:**
- `npm run build` passes
- Compile examples and run GJS host: menu appears, `get > status` returns receiver data
- Run Node host: identical menu appears, `get > status` returns receiver data
- `diff <(gjs host output) <(node host output)` — menu structure is identical
- `grep -r "gi://" examples/sample-core.ts` returns nothing (no platform imports in core)

Iterate until both hosts produce identical behavior.

---

### 001d: Final release prep _(junior task)_
**Model:** Sonnet or Haiku
**Depends on:** 001a + 001b + 001c all complete
**Branch from:** result of 001c

**Task:**
1. Bump version to `1.0.0` in `package.json`
2. Run `npm run build` — must pass
3. Run `npm pack` — check the tarball contents look right (no test files, no `.github/`, no `examples/` unless we want them)
4. Review `src/index.ts` — confirm all exported types/functions are intentional:
   - `MarkupXmlParser`, `XmlParser`, `XmlObject` (parser)
   - `XCmdPut`, `escapeXml` (command builder)
   - `createYamahaReceiverApi`, `YamahaApiCore` (API factory)
   - `XmlTransport` (transport interface)
5. Update `.github/SCRATCHPAD.md` with final status

**Verify:**
- `node -e "console.log(require('./package.json').version)"` prints `1.0.0`
- `npm run build` exits 0
- `npm pack --dry-run` shows expected file list
- Tarball does NOT include `.github/`, `tests/`, `examples/`, `node_modules/`

---

## Pending Decision (blocks 001a)

**License choice needed from user:**
| Option | SPDX ID | Effect |
|---|---|---|
| MIT | `MIT` | Most permissive. Anyone can use for anything. Best for library adoption. |
| LGPL-3.0 | `LGPL-3.0-only` | Copyleft for the library itself, but consumers can link without being GPL. |
| GPL-3.0 | `GPL-3.0-only` | Strong copyleft. All consumers must also be GPL. Same as gnome-yamaha-avr. |

**Context**: All code in this package (XML parser, command builder, API factory) is original — not copied from any GPL'd GNOME extensions. The GNOME extension consumer (`gnome-yamaha-avr`) is GPL-3.0 but that doesn't force the library to be GPL.

## Acceptance Criteria

- [ ] LICENSE file exists with full license text matching `package.json`
- [ ] README has copy-paste working examples for Node.js, GJS, and browser
- [ ] `examples/host-gjs.ts` runs and produces interactive menu with working API calls
- [ ] `examples/host-node.ts` runs and produces identical interactive menu
- [ ] Both hosts use the same `sample-core.ts` — no duplicated logic
- [ ] All unit tests pass (`npm run build`)
- [ ] `npm pack` produces a clean tarball
- [ ] Version is `1.0.0`

## Notes

- Plan 002 (fix broken sample) is completed and merged. Sample app now works on GJS with real receiver.
- The `GLib.MainLoop` pattern is essential for GJS async — must be documented in README and used in GJS host.
- Examples are NOT compiled by the main `tsconfig.json` (rootDir is `src/`). Need a separate compile step.
- The compiled `examples/yamaha-api-sample.js` should be `.gitignore`d or deleted once the refactor is done.
