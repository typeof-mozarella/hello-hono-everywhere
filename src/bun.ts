import { app } from './app.ts'

// bun sees a default export with fetch() and serves it itself
export default {
  port: Number(process.env.PORT ?? 3000),
  fetch: app.fetch,
}
