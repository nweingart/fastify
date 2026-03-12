'use strict'

const { test } = require('node:test')
const Fastify = require('..')

test('onResponseTime hook should be called with elapsed time', async t => {
  t.plan(4)
  const fastify = Fastify()

  fastify.addHook('onResponseTime', function (request, reply, elapsedTime, done) {
    t.assert.ok(request, 'request is defined')
    t.assert.ok(reply, 'reply is defined')
    t.assert.strictEqual(typeof elapsedTime, 'number')
    t.assert.ok(elapsedTime >= 0, 'elapsedTime is non-negative')
    done()
  })

  fastify.get('/', function (req, reply) {
    reply.send({ hello: 'world' })
  })

  await fastify.inject({
    method: 'GET',
    url: '/'
  })
})

test('onResponseTime hook should work with async/await', async t => {
  t.plan(3)
  const fastify = Fastify()

  fastify.addHook('onResponseTime', async function (request, reply, elapsedTime) {
    t.assert.ok(request, 'request is defined')
    t.assert.ok(reply, 'reply is defined')
    t.assert.strictEqual(typeof elapsedTime, 'number')
  })

  fastify.get('/', function (req, reply) {
    reply.send({ hello: 'world' })
  })

  await fastify.inject({
    method: 'GET',
    url: '/'
  })
})

test('onResponseTime hook should fire after onResponse hook', async t => {
  const order = []
  const fastify = Fastify()

  fastify.addHook('onResponse', function (request, reply, done) {
    order.push('onResponse')
    done()
  })

  fastify.addHook('onResponseTime', function (request, reply, elapsedTime, done) {
    order.push('onResponseTime')
    done()
  })

  fastify.get('/', function (req, reply) {
    reply.send({ hello: 'world' })
  })

  await fastify.inject({
    method: 'GET',
    url: '/'
  })

  t.assert.deepStrictEqual(order, ['onResponse', 'onResponseTime'])
})

test('onResponseTime hook should receive multiple hooks', async t => {
  t.plan(2)
  const fastify = Fastify()

  fastify.addHook('onResponseTime', function (request, reply, elapsedTime, done) {
    t.assert.ok(true, 'first onResponseTime hook called')
    done()
  })

  fastify.addHook('onResponseTime', function (request, reply, elapsedTime, done) {
    t.assert.ok(true, 'second onResponseTime hook called')
    done()
  })

  fastify.get('/', function (req, reply) {
    reply.send({ hello: 'world' })
  })

  await fastify.inject({
    method: 'GET',
    url: '/'
  })
})

test('onResponseTime hook should work on route level', async t => {
  t.plan(1)
  const fastify = Fastify()

  fastify.route({
    method: 'GET',
    url: '/',
    handler: function (req, reply) {
      reply.send({ hello: 'world' })
    },
    onResponseTime: function (request, reply, elapsedTime, done) {
      t.assert.strictEqual(typeof elapsedTime, 'number')
      done()
    }
  })

  await fastify.inject({
    method: 'GET',
    url: '/'
  })
})

test('req.elapsedTime should return elapsed time', async t => {
  t.plan(1)
  const fastify = Fastify()

  fastify.addHook('onResponse', function (request, reply, done) {
    t.assert.ok(request.elapsedTime >= 0, 'request.elapsedTime is non-negative')
    done()
  })

  fastify.get('/', function (req, reply) {
    reply.send({ hello: 'world' })
  })

  await fastify.inject({
    method: 'GET',
    url: '/'
  })
})

test('req.elapsedTime should return 0 before response listeners are set up', async t => {
  t.plan(1)
  const fastify = Fastify()

  fastify.addHook('onRequest', function (request, reply, done) {
    // elapsedTime should be available (start time is set before onRequest runs)
    t.assert.strictEqual(typeof request.elapsedTime, 'number')
    done()
  })

  fastify.get('/', function (req, reply) {
    reply.send({ hello: 'world' })
  })

  await fastify.inject({
    method: 'GET',
    url: '/'
  })
})
