import assert from 'node:assert/strict'
import nodemailer from 'nodemailer'
import { POST } from '../api/contact.js'

const request = payload => new Request('https://portfolio.example/api/contact', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(payload),
})

const invalid = await POST(request({ name: 'A', email: 'bad', message: 'short' }))
assert.equal(invalid.status, 400)

const originalFetch = globalThis.fetch
const originalKey = process.env.RESEND_API_KEY
const originalFrom = process.env.CONTACT_FROM_EMAIL
const originalProvider = process.env.EMAIL_PROVIDER
const originalGmailUser = process.env.GMAIL_USER
const originalGmailPassword = process.env.GMAIL_APP_PASSWORD
const originalCreateTransport = nodemailer.createTransport

try {
  delete process.env.EMAIL_PROVIDER
  delete process.env.GMAIL_USER
  delete process.env.GMAIL_APP_PASSWORD
  process.env.RESEND_API_KEY = 'test-key'
  process.env.CONTACT_FROM_EMAIL = 'Portfolio <hello@example.com>'
  let outbound
  globalThis.fetch = async (url, options) => {
    outbound = { url, options }
    return Response.json({ id: 'test-id' })
  }

  const response = await POST(request({
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    projectType: 'Custom web application',
    message: 'I would like to discuss a new website.',
  }))
  assert.equal(response.status, 200)
  assert.equal(outbound.url, 'https://api.resend.com/emails')
  const email = JSON.parse(outbound.options.body)
  assert.deepEqual(email.to, ['nithin.sivan.1990@gmail.com'])
  assert.equal(email.reply_to, 'ada@example.com')
  assert.match(email.subject, /Custom web application/)
  assert.match(email.text, /discuss a new website/)

  process.env.EMAIL_PROVIDER = 'gmail'
  process.env.GMAIL_USER = 'nithin.sivan.1990@gmail.com'
  process.env.GMAIL_APP_PASSWORD = 'test-app-password'
  let smtpMessage
  nodemailer.createTransport = () => ({
    sendMail: async mail => { smtpMessage = mail },
  })
  const smtpResponse = await POST(request({
    name: 'Grace Hopper',
    email: 'grace@example.com',
    projectType: 'WordPress website',
    message: 'I would like a WordPress project consultation.',
  }))
  assert.equal(smtpResponse.status, 200)
  assert.equal(smtpMessage.to, 'nithin.sivan.1990@gmail.com')
  assert.equal(smtpMessage.replyTo, 'grace@example.com')
  assert.match(smtpMessage.text, /Project type: WordPress website/)
  console.log('Contact function checks passed.')
} finally {
  globalThis.fetch = originalFetch
  nodemailer.createTransport = originalCreateTransport
  if (originalKey === undefined) delete process.env.RESEND_API_KEY
  else process.env.RESEND_API_KEY = originalKey
  if (originalFrom === undefined) delete process.env.CONTACT_FROM_EMAIL
  else process.env.CONTACT_FROM_EMAIL = originalFrom
  if (originalProvider === undefined) delete process.env.EMAIL_PROVIDER
  else process.env.EMAIL_PROVIDER = originalProvider
  if (originalGmailUser === undefined) delete process.env.GMAIL_USER
  else process.env.GMAIL_USER = originalGmailUser
  if (originalGmailPassword === undefined) delete process.env.GMAIL_APP_PASSWORD
  else process.env.GMAIL_APP_PASSWORD = originalGmailPassword
}
