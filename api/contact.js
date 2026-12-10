import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

const MAX_NAME = 120
const MAX_CONTACT = 200
const MAX_MESSAGE = 5000

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' })
  }

  try {
    const { name, contact, message, website } = req.body || {}

    // Honeypot — pretend success so bots don't retry
    if (website) {
      return res.status(200).json({ ok: true })
    }

    if (
      typeof name !== 'string' ||
      !name.trim() ||
      name.length > MAX_NAME ||
      typeof message !== 'string' ||
      !message.trim() ||
      message.length > MAX_MESSAGE ||
      (contact && (typeof contact !== 'string' || contact.length > MAX_CONTACT))
    ) {
      return res.status(400).json({ ok: false, error: 'Invalid submission' })
    }

    const to = process.env.CONTACT_EMAIL
    if (!to || !process.env.RESEND_API_KEY) {
      return res.status(500).json({ ok: false, error: 'Server not configured' })
    }

    const trimmedContact = (contact || '').trim()
    const replyTo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedContact)
      ? trimmedContact
      : undefined

    const { error } = await resend.emails.send({
      from: 'CCF Website <onboarding@resend.dev>',
      to,
      reply_to: replyTo,
      subject: `New concern from ${name.trim()} — Pineridge`,
      text: [
        `Name: ${name.trim()}`,
        `Contact: ${trimmedContact || '(not provided)'}`,
        '',
        message.trim(),
        '',
        `Submitted: ${new Date().toISOString()}`,
      ].join('\n'),
    })

    if (error) {
      return res.status(502).json({ ok: false, error: 'Failed to send' })
    }

    return res.status(200).json({ ok: true })
  } catch {
    return res.status(500).json({ ok: false, error: 'Something went wrong' })
  }
}
