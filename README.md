# hello-hono-everywhere

One tiny Hono app (`src/app.ts`), five runtimes. Each one gets a few-line adapter in `src/`.

## numbers

Measured 2025-04-24 on my machine, everything inside docker (WSL2, 4 cpus).
startup = spawn the process until the first 200 on `GET /`, median of 10 runs (wrangler: 5),
see `scripts/startup.mjs`.

| target | how | startup | bundle (min / gzip) |
|---|---|---|---|
| node 22 | `node --experimental-strip-types src/node.ts` | 96 ms | - |
| node 22, bundled | `node dist/node.mjs` | 48 ms | 27.9 KB / 11.0 KB |
| bun 1.2 | `bun src/bun.ts` | 28 ms | - |
| deno 2.2 | `deno run src/deno.ts` | 41 ms | - |
| workers | `wrangler dev` (local workerd) | 425 ms | 21.2 KB / 8.5 KB |
| lambda | node + fake event, `scripts/invoke-lambda.ts` | 86 ms | 25.0 KB / 9.6 KB |

- `wrangler dev` includes wrangler bundling the worker and booting workerd plus its proxy. not an edge cold start, can't measure that from here.
- lambda isn't lambda. it's node importing the bundle and calling the handler with a fake function url event. no init phase, no zip, no aws.
- bundles are esbuild, minified (`npm run build`). bun and deno just run the ts.
- node running ts from source is the slowest of the lot, bundling it first halves it.

## run

```sh
npm ci
npm run dev:node       # :3000
npm run dev:bun        # :3000
npm run dev:deno       # :3000, uses the node_modules npm installed, no deno.lock
npm run dev:worker     # wrangler dev, :8787
npm run build && npm run invoke:lambda
npm run client         # rpc client, API_URL defaults to http://localhost:3000
npm run typecheck
```

Routes: `GET /`, `GET /hello/:name`, `POST /echo` with `{"msg": "..."}`. `runtime` in the responses is hono's
`getRuntimeKey()`. lambda says `node`, which is fair.

Nothing here is deployed. `scripts/deploy-lambda.sh` is a stub, workers would be `wrangler deploy` with an account I didn't bother making.
