import { app } from './app.ts'

console.log('deno', Deno.version.deno)

Deno.serve({ port: Number(Deno.env.get('PORT') ?? 3000) }, app.fetch)
