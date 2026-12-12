import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { desk, planner } from './agent.mts'

const html = readFileSync(new URL('./index.html', import.meta.url))
const model = process.env.OLLAMA_MODEL
const queue = desk(planner(model))
const host = '127.0.0.1:4318'

createServer(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; frame-ancestors 'none'")
  if (req.headers.host !== host) return res.writeHead(403).end()
  if (req.method === 'GET' && req.url === '/')
    return res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(html)
  res.setHeader('Content-Type', 'application/json')
  try {
    if (req.method === 'POST' && req.headers.origin === 'http://' + host &&
        req.headers['content-type'] === 'application/json') {
      let body = ''
      for await (const chunk of req) {
        body += chunk
        if (body.length > 2048) throw Error('Request too large')
      }
      const { id, token, approve } = JSON.parse(body)
      if (req.url === '/propose') await queue.propose(id)
      else if (req.url === '/decide') queue.decide(id, token, approve)
      else throw Error('Unknown action')
    } else if (req.method !== 'GET' || req.url !== '/state') {
      return res.writeHead(403).end('{}')
    }
    res.end(JSON.stringify({ ...queue.state(), mode: model || 'Offline rules' }))
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Request failed'
    res.writeHead(400).end(JSON.stringify({ error: message }))
  }
}).listen(4318, '127.0.0.1', () => console.log('http://' + host))
