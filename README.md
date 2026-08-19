# ASCII Binary Converter

A React and Node.js utility that encodes standard ASCII text into grouped 8-bit
binary, or decodes binary groups back into text, with a character-by-character
byte map.

## Requirements

- Node.js 24 or newer
- pnpm 10 (`corepack enable pnpm` picks up the version pinned in
  `package.json`)

No database is required. Conversion is stateless and runs entirely in memory.

## Getting started

```bash
corepack enable pnpm
pnpm install
```

The app is two processes in development. Run each in its own terminal:

```bash
pnpm run dev:api   # Express API on http://localhost:5001
pnpm run dev:web   # Vite dev server on http://localhost:5173
```

Then open http://localhost:5173. The client calls same-origin paths such as
`/api/convert`, and the Vite dev server proxies those to the API.

### Other commands

| Command | Description |
| --- | --- |
| `pnpm run build` | Typecheck everything, then build the API bundle and the web client |
| `pnpm run start` | Run the production server (serves the built client and the API together) |
| `pnpm run typecheck` | Typecheck all packages |
| `pnpm --filter @workspace/api-spec run codegen` | Regenerate API hooks and Zod schemas from the OpenAPI spec |

### Environment variables

Every variable is optional locally; the defaults match the commands above.

| Variable | Default | Used by |
| --- | --- | --- |
| `PORT` | `5001` (API), `5173` (web) | Both |
| `NODE_ENV` | unset (pretty-printed logs) | API; set to `production` for JSON logs |
| `LOG_LEVEL` | `info` | API |
| `PUBLIC_DIR` | `artifacts/ascii-binary-converter/dist/public` | API static file serving |
| `BASE_PATH` | `/` | Web build (`base` for asset URLs) |
| `API_PROXY_TARGET` | `http://localhost:5001` | Web dev server proxy |

## Deploying to Render

`render.yaml` defines a single Web Service: `pnpm run build` compiles both
packages, and the Express process then serves the built client alongside the API
so there is no CORS configuration or separate API host to manage.

1. Commit `pnpm-lock.yaml` — the build uses `--frozen-lockfile`.
2. In Render, create a new **Blueprint** and point it at this repository. Render
   reads `render.yaml` and provisions the service.
3. Render injects `PORT`, and the health check at `/api/healthz` gates each
   deploy.

To deploy without a blueprint, create a Web Service manually with the
`buildCommand` and `startCommand` from `render.yaml`, and set `NODE_VERSION` to
`24.19.0`.

## Project layout

This is a pnpm workspace.

- `artifacts/api-server` — Express 5 API, bundled to a single ESM file by esbuild
- `artifacts/ascii-binary-converter` — Vite + React 19 client
- `lib/api-spec` — `openapi.yaml`, the source of truth for the API contract, plus
  Orval codegen config
- `lib/api-zod` — generated Zod schemas shared by the API routes
- `lib/api-client-react` — generated React Query hooks and the shared fetch wrapper
- `lib/db` — Drizzle setup, currently unused by the converter

Key files:

- `artifacts/ascii-binary-converter/src/App.tsx` — converter UI and client state
- `artifacts/ascii-binary-converter/src/index.css` — visual theme and responsive layout
- `artifacts/api-server/src/routes/convert.ts` — ASCII validation and encoding
- `artifacts/api-server/src/routes/decode.ts` — binary group validation and decoding

## API

| Endpoint | Description |
| --- | --- |
| `GET /api/healthz` | Service health |
| `POST /api/convert` | `{ text }` to 8-bit binary groups |
| `POST /api/decode` | `{ binary }` (space-separated 8-bit groups) back to text |

Both conversion endpoints return the same per-byte result shape, so the UI can
switch modes without separate result components.

## Design notes

- Conversion is stateless; text is processed in memory and never stored.
- The API rejects characters outside standard ASCII (0–127) rather than silently
  producing misleading multi-byte output.
- The client uses generated hooks so the frontend and API share one typed
  contract.
- `pnpm-workspace.yaml` sets `minimumReleaseAge: 1440`, which blocks npm
  packages published less than a day ago as a supply-chain defense. Leave it on.
