// spawn -> first 200 on GET /, N runs, prints median/min/max.
// works under node, bun and deno (node:child_process + fetch), so each runtime gets timed from inside its own image.
//
//   node scripts/startup.mjs [--runs 10] [--port 3000] [--exit] -- <cmd...>
//
// --exit: don't poll, just time until the command exits 0 (for the lambda invoke script)
import { spawn } from 'node:child_process'

const argv = process.argv.slice(2)
const sep = argv.indexOf('--')
if (sep === -1) {
  console.error('usage: startup.mjs [--runs N] [--port P] [--exit] -- cmd...')
  process.exit(1)
}
const opts = argv.slice(0, sep)
const cmd = argv.slice(sep + 1)
const opt = (name, def) => (opts.includes(name) ? opts[opts.indexOf(name) + 1] : def)

const runs = Number(opt('--runs', 10))
const port = Number(opt('--port', 3000))
const untilExit = opts.includes('--exit')

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function once() {
  const t0 = performance.now()
  const child = spawn(cmd[0], cmd.slice(1), {
    stdio: 'ignore',
    detached: true,
    env: { ...process.env, PORT: String(port) },
  })
  const exited = new Promise((r) => child.on('exit', (code) => r(code)))
  try {
    if (untilExit) {
      const code = await exited
      if (code !== 0) throw new Error(`exit ${code}`)
      return performance.now() - t0
    }
    for (;;) {
      try {
        const res = await fetch(`http://127.0.0.1:${port}/`)
        // check the body too, wrangler's proxy can be up before the worker is
        if (res.ok && (await res.text()).includes('"hello"')) return performance.now() - t0
      } catch {}
      if (performance.now() - t0 > 30_000) throw new Error('no answer after 30s')
      await sleep(5)
    }
  } finally {
    // kill the whole group, wrangler leaves workerd running otherwise
    try {
      process.kill(-child.pid, 'SIGKILL')
    } catch {
      child.kill('SIGKILL')
    }
    await exited
    await sleep(100)
  }
}

const times = []
for (let i = 0; i < runs; i++) times.push(await once())
times.sort((a, b) => a - b)
const ms = (n) => `${n.toFixed(0)} ms`
console.log(cmd.join(' '))
console.log(`  runs ${runs}  median ${ms(times[Math.floor(runs / 2)])}  min ${ms(times[0])}  max ${ms(times[runs - 1])}`)
