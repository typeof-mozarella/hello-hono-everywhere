import { hc } from 'hono/client'
import type { AppType } from './app.ts'

const client = hc<AppType>(process.env.API_URL ?? 'http://localhost:3000')

const root = await (await client.index.$get()).json()
console.log('runtime:', root.runtime)

const res = await client.hello[':name'].$get({ param: { name: 'rpc' } })
const { message } = await res.json() // string, inferred
console.log(message)

const echo = await client.echo.$post({ json: { msg: 'ping' } })
if (echo.ok) console.log((await echo.json()).echo)

// await client.echo.$post({ json: { msg: 42 } })  // nope, type error. good
// await client.nope.$get()                          // also nope
