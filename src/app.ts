import { Hono } from 'hono'
import { getRuntimeKey } from 'hono/adapter'

// TODO workers, lambda
export const app = new Hono()

app.get('/', (c) => c.json({ hello: 'world', runtime: getRuntimeKey() }))

app.get('/hello/:name', (c) => {
  const name = c.req.param('name')
  return c.json({ message: `hello ${name}`, runtime: getRuntimeKey() })
})

app.post('/echo', async (c) => {
  const body = await c.req.json()
  return c.json(body)
})
