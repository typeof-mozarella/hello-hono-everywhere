import { build } from 'esbuild'
import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'

const targets = {
  node: { entryPoints: ['src/node.ts'], platform: 'node', outfile: 'dist/node.mjs' },
  lambda: { entryPoints: ['src/lambda.ts'], platform: 'node', outfile: 'dist/lambda/index.mjs' },
  // same conditions wrangler uses, roughly
  worker: {
    entryPoints: ['src/worker.ts'],
    platform: 'browser',
    conditions: ['workerd', 'worker', 'browser'],
    outfile: 'dist/worker.js',
  },
}

const kb = (n) => `${(n / 1024).toFixed(1)} KB`

for (const [name, opts] of Object.entries(targets)) {
  await build({ bundle: true, minify: true, format: 'esm', target: 'es2022', logLevel: 'warning', ...opts })
  const buf = readFileSync(opts.outfile)
  console.log(`${name.padEnd(7)} ${kb(buf.length).padStart(9)}   gzip ${kb(gzipSync(buf).length)}`)
}
