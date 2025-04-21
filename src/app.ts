import { Hono } from 'hono'
import { getRuntimeKey } from 'hono/adapter'
import { validator } from 'hono/validator'

// has to be one chain, otherwise AppType doesn't see the routes and the client is all `unknown`
export const app = new Hono()
  .get('/', (c) => c.json({ hello: 'world', runtime: getRuntimeKey() }))
  .get('/hello/:name', (c) => {
    const name = c.req.param('name')
    return c.json({ message: `hello ${name}`, runtime: getRuntimeKey() })
  })
  .post(
    '/echo',
    validator('json', (value, c) => {
      if (typeof value?.msg !== 'string') return c.text('want {"msg": "..."}', 400)
      return { msg: value.msg as string }
    }),
    (c) => c.json({ echo: c.req.valid('json').msg, runtime: getRuntimeKey() }),
  )

export type AppType = typeof app
