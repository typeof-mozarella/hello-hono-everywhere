#!/bin/sh
# stub. there is no aws account behind this, it just documents the idea.
#
#   npm run build
#   (cd dist/lambda && zip -q ../lambda.zip index.mjs)
#   aws lambda update-function-code --function-name hello-hono --zip-file fileb://dist/lambda.zip
#
# runtime nodejs22.x, handler index.handler, function url with auth NONE.
echo "deploy-lambda: not wired up, nothing deployed" >&2
exit 1
