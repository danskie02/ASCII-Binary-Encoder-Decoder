# ASCII Binary Converter

A focused React and Node.js utility that encodes standard ASCII text into grouped 8-bit binary or decodes binary groups back into text, with a character-by-character byte map.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm --filter @workspace/ascii-binary-converter run dev` — run the web app
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- No database is required for the converter's current stateless workflow.

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/ascii-binary-converter/src/App.tsx` — converter UI and client interaction state
- `artifacts/ascii-binary-converter/src/index.css` — signal-analyzer visual theme and responsive layout
- `artifacts/api-server/src/routes/convert.ts` — ASCII validation and binary conversion endpoint
- `artifacts/api-server/src/routes/decode.ts` — binary group validation and text decoding endpoint
- `lib/api-spec/openapi.yaml` — source of truth for the conversion API contract

## Architecture decisions

- Conversion is intentionally stateless; text is processed in memory and is not stored.
- The API rejects characters outside standard ASCII (0–127) instead of silently producing misleading multi-byte output.
- Encoding and decoding share the same per-byte result shape so the UI can switch modes without separate result components.
- The web client uses generated API hooks so the frontend and Node API share one typed contract.

## Product

Users can switch between encoding text to binary and decoding space-separated 8-bit ASCII groups back to text. Both modes support examples, keyboard shortcuts, copy actions, per-character ASCII inspection, and service health, loading, error, empty, and responsive mobile states.

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

_Populate as you build — sharp edges, "always run X before Y" rules._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
