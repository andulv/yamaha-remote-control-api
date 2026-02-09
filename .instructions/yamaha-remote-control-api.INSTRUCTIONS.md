# yamaha-remote-control-api — Project Instructions

> **Purpose**: Project-specifics for `yamaha-remote-control-api`. A transport-agnostic TypeScript library for controlling Yamaha AV receivers via their legacy XML-over-HTTP protocol.
> **Priority**: Read `.instructions/SCRATCHPAD.md` first.

## 0. Current status and roadmap
DONE Prototype phase, see how the API works and experiment tech and architecture. When done we have settled on a API and design that we will refine.

ONGOING Alpha phase. Move fast, not concerned about breaking changes, existing clients or short-term stability. Focus on building out the API, writing tests, and iterating on design. Design for long-term stability, maintainability and extensibility, but don't worry about perfecting the API yet. Feel free to make simple/hacky shortcuts if it helps move faster, as long as they are clearly marked with TODOs and are encapsulated in a way that they can be easily refactored later.
We like to avoid major changes to design and tech in this phase, but if we discover something that would be a clear improvement, we can make the change and refactor existing code as needed. The goal is to get to a stable API design and codebase that we are happy with, even if it means some refactoring along the way. 

NEXT BETA. Squash bugs. Polish API and details. Write docs. Review and refine tests. Push to github and npm. Breaking changes still allowed, but should be covered by tests. Avoid regressions is hard priority. Focus on getting to a stable 1.0 release with an architecure that is sound and code that is stable and solid even if rough around the edges and lacking features. When fixing bugs and polish focus on fixing them in a way that makes the codebase more maintainable and solid, even if it means more work in the short term.


## 1. What This Package Is

A **library** (not an application). Consumers import it and provide their own `XmlTransport` implementation for their platform:

- **GJS** (GNOME JavaScript): Use `Soup.Session` for HTTP
- **Node.js**: Use `fetch` or `http` module
- **Browser**: Use `fetch` API

The package exports: `createYamahaReceiverApi`, `MarkupXmlParser`, `XCmdPut`, `escapeXml`, and the `XmlTransport` / `XmlParser` / `XmlObject` types.

## 2. Project Structure

```
src/
├── index.ts          # Public exports
├── api.ts            # Main API factory (createYamahaReceiverApi)
├── transport.ts      # XmlTransport interface definition
├── xml-parser.ts     # MarkupXmlParser (pure JS XML parser)
└── xml-command.ts    # XCmdPut command builder + escapeXml
examples/
├── yamaha-api-sample.ts    # Platform-agnostic sample core (TBD)
├── host-gjs.ts             # GJS host for sample (TBD)
└── host-node.ts            # Node.js host for sample (TBD)
tests/
└── unit-tests.js     # GJS ESM tests (run via npm test)
doc/
└── yamaha-api-desc.xml     # Yamaha API XML specification
```

## 3. Architecture

- **Zero runtime dependencies**. Pure TypeScript compiled to ES2022 ESM.
- **Transport-agnostic**. The `XmlTransport` interface has one method: `postXml(xmlBody: string): Promise<string>`.
- **No platform-specific imports** in `src/`. No `gi://`, no `fs`, no `fetch`. Pure logic only.
- The XML parser (`MarkupXmlParser`) is a hand-written recursive descent parser — no DOM, no DOMParser, no external libs.

## 4. Development

```bash
npm install             # Install dev deps (TypeScript only)
npm run build           # Compile + run unit tests
npm run build:notest    # Compile only
npm run build:pack      # Build, test, bump patch, create tarball
npm run build:publish   # Build, test, bump patch, publish to npm
```

## 5. Testing Strategy

1. **Unit tests** (`npm test` / `npm run build`): Run via GJS. Tests XML parsing, command building, escaping.
2. **All tests import from `dist/`** — never reimplement logic in test files.
3. **No integration tests in this repo** — that's the consumer's responsibility (e.g., `gnome-yamaha-avr` has `test-api-gjs.js`).

## 6. Key Design Decisions

- **No convenience `createTransport` functions in the core package.** Transports are platform-specific; including them would add platform dependencies. Instead, README shows copy-paste transport implementations for each platform.
- **The API factory returns a plain object tree**, not a class. This makes it easy to destructure and use only what you need.
- **All API methods are async** (return `Promise<XmlObject>`), even though the XML parsing is synchronous, because the transport is async.

## 7. Versioning

- `package.json` `"version"` field is the single source of truth.
- Bump before every publish. `build:pack` and `build:publish` scripts auto-bump patch.

## 8. Common Pitfalls

- **Imports must end in `.js`**: `import { x } from './api.js'` (not `.ts`).
- **No Node.js APIs in `src/`**: No `fs`, `path`, `Buffer`, `process`. Only standard ES2022.
- **No GJS APIs in `src/`**: No `gi://`, `imports.gi`, `imports.system`.
- **Tests run via GJS**: Even though this is a platform-agnostic library, the test runner is GJS because the project originated there. Tests must not use any GJS-specific APIs beyond `print()`.
