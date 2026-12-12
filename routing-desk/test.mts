import { test } from 'node:test'
import assert from 'node:assert/strict'
import { desk, planner } from './agent.mts'

test('routing needs approval, and replay fails', async () => {
  const d = desk(planner())
  const p = await d.propose('T-104')
  assert.equal(d.state().tickets[0].team, null)
  p.team = 'Accounts'
  d.decide(p.id, p.token, true)
  assert.equal(d.state().tickets[0].team, 'Billing')
  assert.throws(() => d.decide(p.id, p.token, true))
  await assert.rejects(d.propose(p.id))
})

test('a rejection records the decision and leaves the ticket open', async () => {
  const d = desk(planner())
  const p = await d.propose('T-105')
  d.decide(p.id, p.token, false)
  assert.equal(d.state().tickets[1].team, null)
  assert.deepEqual(d.state().log, ['T-105 · Delivery · Rejected'])
})

test('tokens cannot cross tickets or outlast a new proposal', async () => {
  const d = desk(planner())
  const p = await d.propose('T-104')
  await d.propose('T-106')
  assert.throws(() => d.decide('T-106', p.token, true))
  await d.propose(p.id)
  assert.throws(() => d.decide(p.id, p.token, true))
})

test('unknown and premature actions fail closed', async () => {
  for (const step of [{ tool: 'approve' }, { tool: 'propose_route', team: 'Other' },
    { tool: 'propose_route', team: 'Billing' }, null]) {
    const d = desk(async () => step)
    await assert.rejects(d.propose('T-104'))
    assert.deepEqual(d.state().pending, [])
  }
})

test('a repeating planner hits the call limit', async () => {
  const d = desk(async () => ({ tool: 'read_ticket' }))
  await assert.rejects(d.propose('T-104'), /limit/)
})
