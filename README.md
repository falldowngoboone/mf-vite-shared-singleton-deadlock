# Repro: shared `singleton` importing another shared `singleton` deadlocks host bootstrap (1.15.0+)

A `@module-federation/vite` host hangs forever during bootstrap when one shared
`singleton` module statically imports **another** shared `singleton` module. The
host loads `mf-entry-bootstrap` → `hostInit` → the two `loadShare` virtual
modules, then deadlocks — `loadRemote` is never reached, `remoteEntry.js` is
never requested, no error is logged. The page hangs silently.

Regressed in **1.15.0**. Last good version is **1.14.5**.

## Setup

- `@repro/i18n` — a shared `singleton`. Trivial synchronous module.
- `@repro/api` — a shared `singleton` that does `import {i18n} from '@repro/i18n'`.
- `host` — declares both as `singleton`, consumes `@repro/api` during bootstrap,
  then `loadRemote('remote/Widget')`, then sets `data-health="pass"`.
- `remote` — exposes a trivial widget, declares the same shared singletons.

## Preconditions (why this is rarely reported)

Both shared singletons are consumed as **workspace source** — their
`package.json` `exports` point at TS source, not built JS:

```jsonc
// packages/shared-api/package.json
"exports": { ".": { "import": "./src/index.ts" } }
```

This routes them through the plugin's `usesLazyLocalFallback` path, which wraps
each shared module in a top-level `await import(localSource)`. That top-level
await, sitting inside the `@repro/api` → `@repro/i18n` static-import cycle, is
the lethal ingredient. Projects that share **built** npm packages take the
non-TLA path and never hit this — which is why it's seldom reported. Note this
is a legitimate, common monorepo setup, not a misconfiguration.

## Run

```bash
npm install
npx playwright install chromium webkit
npm run build
npm test
```

**Result:** the `host bootstrap` test times out (30s) — `data-health` is never
set because bootstrap deadlocks. Fails on Chromium and WebKit.

## Bisect

| `@module-federation/vite` | `vite` | Result |
| --- | --- | --- |
| **1.16.2** | 8.0.14 | ❌ deadlock |
| **1.14.5** | 8.0.8  | ✅ passes |

(1.14.x requires vite ≤ 8.0.8: 8.0.9+ ships Rolldown ≥ rc.16, which rejects the
TLA in 1.14.x's `loadShare` shims with `[REQUIRE_TLA]`. 1.15.0 removed that TLA,
which is the rewrite that introduced this deadlock.)

## Minimal trigger (bisected by removing one trait at a time)

| api imports i18n | i18n is shared `singleton` | Result |
| --- | --- | --- |
| ✓ | ✓ | ❌ deadlock |
| ✗ | ✓ | ✅ passes |
| ✓ | ✗ (regular dep) | ✅ passes |

The deadlock requires **both**: the import relationship *and* both modules being
shared singletons. Top-level async init in the imported module is **not**
required (a trivial synchronous module deadlocks the same way).

## Why it deadlocks deterministically here (a real app may be timing-dependent)

The root cause is that Rolldown hoists its injected `__vite_preload` helper into
whichever `loadShare` chunk first uses it; that creates a static import from one
shared singleton's `loadShare` chunk to another's, closing a top-level-await
cycle that can never resolve.

Each `loadShare` wrapper guards its top-level `await import()` on a share cache
(`if (cached === undefined) cached = await import(localSource)`). The deadlock
only fires if **both** shares are still uncached when the cyclic evaluation
runs. This minimal repro never pre-populates the cache, so it deadlocks
**deterministically on both Chromium and WebKit**.

A real application whose shell initializes the shared scope before the cyclic
eval can win that race in one engine but not another, producing a
**browser-specific** (e.g. Chromium-only) hang. That is the *same* bug — same
import cycle, same hoisted helper — surfacing under a timing-dependent
condition rather than a deterministic one. A deterministic both-browser repro is
the stronger regression guard, which is why this repro does not pre-populate.
