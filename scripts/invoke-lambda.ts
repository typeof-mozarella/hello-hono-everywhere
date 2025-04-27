// poor man's lambda: import the bundle and throw a fake function-url event at it
import type { APIGatewayProxyEventV2 } from 'aws-lambda'

const file = process.argv[2] ?? 'dist/lambda/index.mjs'
const { handler } = await import(new URL(file, `file://${process.cwd()}/`).href)

const event = (method: string, path: string, body?: unknown): APIGatewayProxyEventV2 => ({
  version: '2.0',
  routeKey: '$default',
  rawPath: path,
  rawQueryString: '',
  headers: { host: 'example.lambda-url.eu-central-1.on.aws', 'content-type': 'application/json' },
  requestContext: {
    accountId: '123456789012',
    apiId: 'example',
    domainName: 'example.lambda-url.eu-central-1.on.aws',
    domainPrefix: 'example',
    http: { method, path, protocol: 'HTTP/1.1', sourceIp: '127.0.0.1', userAgent: 'invoke-lambda' },
    requestId: 'local',
    routeKey: '$default',
    stage: '$default',
    time: '21/Apr/2025:13:30:00 +0000',
    timeEpoch: 1745242200000,
  },
  body: body === undefined ? undefined : JSON.stringify(body),
  isBase64Encoded: false,
})

for (const e of [event('GET', '/'), event('GET', '/hello/lambda'), event('POST', '/echo', { msg: 'hi' })]) {
  const res = await handler(e)
  console.log(e.requestContext.http.method, e.rawPath, res.statusCode, res.body)
}
