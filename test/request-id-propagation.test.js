'use strict'

const { test } = require('node:test')
const Fastify = require('..')

test('response includes generated X-Request-Id by default', async (t) => {
  t.plan(2)

  const fastify = Fastify()

  fastify.get('/', (req, reply) => {
    reply.send({ id: req.id })
  })

  const response = await fastify.inject({ method: 'GET', url: '/' })
  t.assert.ok(response.headers['x-request-id'])
  t.assert.strictEqual(response.headers['x-request-id'], (await response.json()).id)
})

test('response echoes back incoming X-Request-Id', async (t) => {
  t.plan(2)
  const REQUEST_ID = 'custom-req-id-123'

  const fastify = Fastify()

  fastify.get('/', (req, reply) => {
    reply.send({ id: req.id })
  })

  const response = await fastify.inject({ method: 'GET', url: '/', headers: { 'x-request-id': REQUEST_ID } })
  t.assert.strictEqual(response.headers['x-request-id'], REQUEST_ID)
  const body = await response.json()
  t.assert.strictEqual(body.id, REQUEST_ID)
})

test('requestIdResponseHeader can be customized', async (t) => {
  t.plan(2)

  const fastify = Fastify({
    requestIdResponseHeader: 'x-custom-response-id'
  })

  fastify.get('/', (req, reply) => {
    reply.send({ id: req.id })
  })

  const response = await fastify.inject({ method: 'GET', url: '/' })
  t.assert.ok(response.headers['x-custom-response-id'])
  t.assert.strictEqual(response.headers['x-custom-response-id'], (await response.json()).id)
})

test('requestIdResponseHeader can be disabled', async (t) => {
  t.plan(1)

  const fastify = Fastify({
    requestIdResponseHeader: false
  })

  fastify.get('/', (req, reply) => {
    reply.send({ id: req.id })
  })

  const response = await fastify.inject({ method: 'GET', url: '/' })
  t.assert.strictEqual(response.headers['x-request-id'], undefined)
})

test('requestIdHeader defaults to x-request-id', async (t) => {
  t.plan(1)
  const REQUEST_ID = 'from-header-42'

  const fastify = Fastify()

  fastify.get('/', (req, reply) => {
    reply.send({ id: req.id })
  })

  const response = await fastify.inject({ method: 'GET', url: '/', headers: { 'x-request-id': REQUEST_ID } })
  const body = await response.json()
  t.assert.strictEqual(body.id, REQUEST_ID)
})

test('requestIdHeader false disables header reading', async (t) => {
  t.plan(1)

  const fastify = Fastify({
    requestIdHeader: false
  })

  fastify.get('/', (req, reply) => {
    reply.send({ id: req.id })
  })

  const response = await fastify.inject({ method: 'GET', url: '/', headers: { 'x-request-id': 'should-be-ignored' } })
  const body = await response.json()
  t.assert.notStrictEqual(body.id, 'should-be-ignored')
})
