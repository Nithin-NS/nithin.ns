import nodemailer from 'nodemailer'
import { adminEmail, clientEmail } from './emailTemplates.js'

const recipient = 'nithin.sivan.1990@gmail.com'
const projectTypes = new Set([
  'WordPress website',
  'Custom web application',
  'Vue / Nuxt application',
  'WooCommerce store',
  'Website redesign',
  'Maintenance & optimization',
  'Other',
])
let smtpTransporter

const json = (data, status = 200) => Response.json(data, {
  status,
  headers: { 'Cache-Control': 'no-store' },
})

function clean(value, max) {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

async function deliver({ to, replyTo, subject, text, html }, { useGmail, gmailUser, gmailAppPassword, apiKey, from }) {
  if (useGmail) {
    smtpTransporter ??= nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: { user: gmailUser, pass: gmailAppPassword },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    })
    await smtpTransporter.sendMail({
      from: `Nithin.N.S <${gmailUser}>`,
      to,
      replyTo,
      subject,
      text,
      html,
    })
    return
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: replyTo,
      subject,
      text,
      html,
    }),
  })
  if (!response.ok) throw new Error(`Email provider returned ${response.status}`)
}

export async function POST(request) {
  if (!request.headers.get('content-type')?.includes('application/json')) {
    return json({ error: 'Please send the form as JSON.' }, 415)
  }

  let payload
  try {
    payload = await request.json()
  } catch {
    return json({ error: 'The form could not be read.' }, 400)
  }

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return json({ error: 'The form could not be read.' }, 400)
  }

  // Quietly accept automated submissions caught by the hidden field.
  if (payload.website) return json({ ok: true })

  const name = clean(payload.name, 100)
  const email = clean(payload.email, 254)
  const projectType = clean(payload.projectType, 80)
  const message = clean(payload.message, 5000)

  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !projectTypes.has(projectType) || message.length < 10) {
    return json({ error: 'Please enter your name, a valid email, a project type, and a message of at least 10 characters.' }, 400)
  }

  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.CONTACT_FROM_EMAIL
  const gmailUser = process.env.GMAIL_USER
  const gmailAppPassword = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, '')
  const useGmail = process.env.EMAIL_PROVIDER === 'gmail' || (!apiKey && gmailUser && gmailAppPassword)
  if (useGmail && (!gmailUser || !gmailAppPassword)) {
    return json({ error: 'Contact form email is not configured yet. Please email me directly.' }, 503)
  }
  if (!useGmail && (!apiKey || !from)) {
    return json({ error: 'Contact form email is not configured yet. Please email me directly.' }, 503)
  }

  const delivery = { useGmail, gmailUser, gmailAppPassword, apiKey, from }
  const admin = adminEmail({ name, email, projectType, message })
  const client = clientEmail({ name, projectType })
  try {
    await deliver({ ...admin, to: recipient, replyTo: email }, delivery)
  } catch (error) {
    console.error('Admin enquiry delivery failed:', error)
    return json({ error: 'Your message could not be sent. Please email me directly.' }, 502)
  }

  try {
    await deliver({ ...client, to: email, replyTo: recipient }, delivery)
    return json({ ok: true, receiptSent: true })
  } catch (error) {
    console.error('Client thank-you delivery failed:', error)
    return json({ ok: true, receiptSent: false })
  }
}
