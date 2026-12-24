// Starts the real AI function against local Supabase and a fake model.
import { execFileSync, spawn } from 'node:child_process'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'

// The binary itself: `node_modules/.bin/deno` is a wrapper, and stopping it leaves Deno running.
const deno = 'node_modules/deno/deno'
const entry = 'tests/ai/serve.deno.ts'

/** The parts of a request to the model that tests check. */
export type ModelRequest = { messages: Array<{ role: string; content: string }>; stream?: boolean }
/** What the fake model answers: some text, or an HTTP error. */
type Reply = { text: string } | { status: number }

/** Stands in for the Anthropic API. Records what it was sent and replies as told. */
async function startFakeModel() {
  const requests: ModelRequest[] = []
  const model = { url: '', requests, reply: { text: 'Fake reply' } as Reply, stop: () => server.close() }

  const server = createServer(async (request, response) => {
    let body = ''
    for await (const chunk of request) body += chunk
    const sent = JSON.parse(body) as ModelRequest
    requests.push(sent)

    const { reply } = model
    if ('status' in reply) {
      response.writeHead(reply.status, { 'content-type': 'application/json' })
      response.end(JSON.stringify({ type: 'error', error: { type: 'invalid_request_error', message: 'secret detail' } }))
      return
    }
    const message = { id: 'msg_fake', type: 'message', role: 'assistant', model: 'fake', stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 } }
    if (!sent.stream) {
      response.writeHead(200, { 'content-type': 'application/json' })
      response.end(JSON.stringify({ ...message, stop_reason: 'end_turn', content: [{ type: 'text', text: reply.text }] }))
      return
    }
    response.writeHead(200, { 'content-type': 'text/event-stream' })
    const send = (type: string, data: object) => response.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`)
    send('message_start', { message: { ...message, stop_reason: null, content: [] } })
    send('content_block_start', { index: 0, content_block: { type: 'text', text: '' } })
    send('content_block_delta', { index: 0, delta: { type: 'text_delta', text: reply.text } })
    send('content_block_stop', { index: 0 })
    send('message_delta', { delta: { stop_reason: 'end_turn', stop_sequence: null }, usage: { output_tokens: 1 } })
    send('message_stop', {})
    response.end()
  })
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  model.url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  return model
}

/**
 * Starts the AI function on a free local port, connected to a fake model.
 *
 * @param dailyLimit How many questions each family may ask per day.
 * @returns The function's address, the fake model, and `stop`, which must be
 * awaited so no server is left running.
 */
export async function startAssistant(dailyLimit: number) {
  // Download packages first, so the function itself can run without internet access.
  execFileSync(deno, ['cache', '--no-config', entry, 'supabase/functions/ai-assistant/index.ts'], { stdio: 'pipe' })

  const model = await startFakeModel()
  const child = spawn(
    deno,
    // Network access to this machine only: a mistake can't reach the real model.
    ['run', '--no-config', '--cached-only', '--no-prompt', '--allow-env', '--allow-net=127.0.0.1', entry],
    {
      env: {
        PATH: process.env.PATH,
        HOME: process.env.HOME,
        SUPABASE_URL: process.env.LOCAL_SUPABASE_URL,
        SUPABASE_ANON_KEY: process.env.LOCAL_SUPABASE_PUBLISHABLE_KEY,
        ANTHROPIC_API_KEY: 'not-a-real-key',
        ANTHROPIC_BASE_URL: model.url,
        AI_DAILY_MESSAGE_LIMIT: String(dailyLimit),
      },
    },
  )
  const exited = new Promise<void>((resolve) => child.on('close', () => resolve()))
  const killChild = () => void child.kill()
  process.on('exit', killChild) // in case the tests end without calling stop
  const stop = async () => {
    child.kill()
    await exited
    process.off('exit', killChild)
    model.stop()
  }

  let log = ''
  const url = await new Promise<string>((resolve, reject) => {
    const read = (chunk: Buffer) => {
      log += chunk
      const address = /http:\/\/127\.0\.0\.1:\d+/.exec(log)
      if (address) resolve(address[0])
    }
    child.stdout.on('data', read)
    child.stderr.on('data', read)
    child.on('error', reject)
    child.on('exit', () => reject(new Error(`The AI function didn't start:\n${log}`)))
  }).catch(async (error) => {
    await stop()
    throw error
  })
  return { url, model, stop }
}
