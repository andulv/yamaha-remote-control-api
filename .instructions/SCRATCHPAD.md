# Scratchpad — AI Agent Notes

## Last Updated: 2026-02-09 (end of day)

### Current State
- **Plan 001** (v1.0 release): `draft` — subtasks defined, 001a done
- On branch: `master` (clean)
- Version: `0.1.0`

### Completed Today
- **Plan 002** (fix sample app): `completed`, merged to master
  - Fixed broken imports (`../dist/index.js`), added inline Soup transport, added `GLib.MainLoop` for async
  - Sample app fully working: menu nav, API calls, real receiver responses confirmed
- **Plan 001a** (license): `completed`, merged to master
  - MIT license chosen. `LICENSE` file, `package.json` field, README reference all in place
- `.github/` scaffolding created (SCRATCHPAD, copilot-instructions, instructions, plans)

### Next Session: Plan 001b (README quick start docs)
- Senior/Opus task — write "Quick Start" section with copy-paste transport + usage examples for Node.js, GJS, browser
- Reference files: `src/transport.ts` (interface), `examples/yamaha-api-sample.ts` (working GJS transport), `../gnome-yamaha-avr/src/soupTransport.ts` (production transport)
- Then 001c (sample refactor into platform-agnostic core + hosts) and 001d (version bump to 1.0.0)

### Key Learnings
- GJS needs `GLib.MainLoop` for async/await — without it the process exits before Promises resolve
- GJS needs `imports.gi.versions.Soup = '3.0'` to avoid version ambiguity warning
- Examples excluded from main `tsconfig.json` — need separate `tsc` invocation to compile
- All code in this package is original (not copied from GPL sources) — MIT license is clean
