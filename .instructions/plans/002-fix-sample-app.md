# Plan 002: Fix Broken Sample Application

**Status:** `completed`
**Branch:** `plan/002-fix-sample-app`
**Created:** 2026-02-09
**Updated:** 2026-02-09

## Goal

Get `examples/yamaha-api-sample.ts` compiling and starting after the API extraction refactor. Minimal fixes only — user will evaluate actual runtime behavior and report back before further work. Plan 001 task 3 will do the real platform-agnostic refactor.

## Context / Why

The sample app doesn't compile. It calls `createYamahaReceiverApi(host, true)` but the function signature changed to `(transport: XmlTransport, parser?: XmlParser)` during the extraction refactor. The sample also wasn't in great shape before the refactor — barely working. So the goal here is just: compiles, starts, shows a menu. User evaluates from there.

**Design constraint**: Minimal fixes. Don't polish or restructure — plan 001 will restructure everything into platform-agnostic core + hosts.

## Tasks

- [x] Add an inline Soup transport to `examples/yamaha-api-sample.ts` (same pattern as `gnome-yamaha-avr/src/soupTransport.ts`)
- [x] Fix the `createYamahaReceiverApi()` call to pass `(transport)` instead of `(host, true)`
- [x] Fix imports: should import from `../dist/index.js` (public API) instead of `../dist/api.js` (internal)
- [x] Build: `npm run build:notest && gjs -m examples/yamaha-api-sample.js` — confirm it starts
- [x] Fix GLib.MainLoop — GJS exits before async calls complete without it
- [x] User evaluated: sample fully working (get status returns real receiver data)

## Acceptance Criteria

- [x] Sample compiles without errors
- [x] `gjs -m examples/yamaha-api-sample.js` starts and shows menu
- [x] `npm run build` passes (existing unit tests unaffected)
- [x] User has evaluated and reported actual status

## Notes

- The sample was "barely working" even before the refactor. Don't assume the menu navigation, parameter handling, or API calls work correctly. Just fix the compile breakage.
- The sample uses GJS-specific imports (`gi://Soup`, `gi://GLib`, `gi://Gio`) for stdin reading and HTTP. This is fine — the platform-agnostic split happens in plan 001.
- The `examples/` directory is excluded from the main `tsconfig.json` (`"rootDir": "./src"`). The sample imports pre-compiled `dist/` files. GJS can run `.js` ESM files — may need to check if it handles `.ts` directly or if a compile step is needed.
- Keep the transport implementation simple and inline. Don't create a separate transport module — plan 001 will handle that.
