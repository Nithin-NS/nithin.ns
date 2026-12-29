import assert from 'node:assert/strict'
import nodemailer from 'nodemailer'
import { POST } from '../api/contact.js'

const request = payload => new Request('https://portfolio.example/api/contact', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(payload),
})

const payload = {
  name: 'Ada <script>alert(1)</script>',
  email: 'ada@example.com',
  projectType: 'Custom web application',
  message: 'I would like to discuss a new website.\n<script>alert(1)</script>',
}

const invalid = await POST(request({ name: 'A', email: 'bad', message: 'short' }))
assert.equal(invalid.status, 400)

const originalFetch = globalThis.fetch
const originalCreateTransport = nodemailer.createTransport
const savedEnv = Object.fromEntries(
  ['RESEND_API_KEY', 'CONTACT_FROM_EMAIL', 'EMAIL_PROVIDER', 'GMAIL_USER', 'GMAIL_APP_PASSWORD']
    .map(key => [key, process.env[key]]),
)

try {
  delete process.env.EMAIL_PROVIDER
  delete process.env.GMAIL_USER
  delete process.env.GMAIL_APP_PASSWORD
  process.env.RESEND_API_KEY = 'test-key'
  process.env.CONTACT_FROM_EMAIL = 'Portfolio <hello@example.com>'

  let outbound = []
  globalThis.fetch = async (url, options) => {
    outbound.push({ url, email: JSON.parse(options.body) })
    return Response.json({ id: 'test-id' })
  }

  const response = await POST(request(payload))
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { ok: true, receiptSent: true })
  assert.equal(outbound.length, 2)
  assert.equal(outbound[0].url, 'https://api.resend.com/emails')
  assert.deepEqual(outbound[0].email.to, ['nithin.sivan.1990@gmail.com'])
  assert.equal(outbound[0].email.reply_to, 'ada@example.com')
  assert.match(outbound[0].email.html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/)
  assert.doesNotMatch(outbound[0].email.html, /<script>alert\(1\)<\/script>/)
  assert.match(outbound[0].email.html, /&lt;N \/&gt;/)
  assert.match(outbound[0].email.text, /Project type: Custom web application/)
  assert.deepEqual(outbound[1].email.to, ['ada@example.com'])
  assert.equal(outbound[1].email.reply_to, 'nithin.sivan.1990@gmail.com')
  assert.match(outbound[1].email.html, /Thanks for reaching out/)
  assert.doesNotMatch(outbound[1].email.html, /I would like to discuss a new website/)

  outbound = []
  globalThis.fetch = async (url, options) => {
    outbound.push({ url, email: JSON.parse(options.body) })
    return outbound.length === 1 ? Response.json({ id: 'admin-id' }) : Response.json({ error: 'failed' }, { status: 502 })
  }
  const partial = await POST(request(payload))
  assert.equal(partial.status, 200)
  assert.deepEqual(await partial.json(), { ok: true, receiptSent: false })
  assert.equal(outbound.length, 2)

  outbound = []
  globalThis.fetch = async (url, options) => {
    outbound.push({ url, email: JSON.parse(options.body) })
    return Response.json({ error: 'failed' }, { status: 502 })
  }
  const failedAdmin = await POST(request(payload))
  assert.equal(failedAdmin.status, 502)
  assert.equal(outbound.length, 1)

  process.env.EMAIL_PROVIDER = 'gmail'
  process.env.GMAIL_USER = 'nithin.sivan.1990@gmail.com'
  process.env.GMAIL_APP_PASSWORD = 'test-app-password'
  const smtpMessages = []
  nodemailer.createTransport = () => ({
    sendMail: async mail => { smtpMessages.push(mail) },
  })
  const smtpResponse = await POST(request({
    name: 'Grace Hopper',
    email: 'grace@example.com',
    projectType: 'WordPress website',
    message: 'I would like a WordPress project consultation.',
  }))
  assert.equal(smtpResponse.status, 200)
  assert.deepEqual(await smtpResponse.json(), { ok: true, receiptSent: true })
  assert.equal(smtpMessages.length, 2)
  assert.equal(smtpMessages[0].to, 'nithin.sivan.1990@gmail.com')
  assert.equal(smtpMessages[0].replyTo, 'grace@example.com')
  assert.equal(smtpMessages[1].to, 'grace@example.com')
  assert.equal(smtpMessages[1].replyTo, 'nithin.sivan.1990@gmail.com')
  assert.match(smtpMessages[1].html, /Thanks for reaching out/)

  console.log('Admin and client email checks passed for Resend and Gmail.')
} finally {
  globalThis.fetch = originalFetch
  nodemailer.createTransport = originalCreateTransport
  for (const [key, value] of Object.entries(savedEnv)) {
    if (value === undefined) delete process.env[key]
    else process.env[key] = value
  }
}
