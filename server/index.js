require('dotenv').config()
const express = require('express')
const cors = require('cors')
const { WebSocketServer } = require('ws')

const app = express()
app.use(cors())
app.use(express.json())

const hasTwilio = !!process.env.TWILIO_ACCOUNT_SID && !!process.env.TWILIO_AUTH_TOKEN && !!process.env.TWILIO_FROM_NUMBER
const hasSmtp = !!process.env.SMTP_HOST && !!process.env.SMTP_USER && !!process.env.SMTP_PASS && !!process.env.EMAIL_FROM

let twilioClient = null
if(hasTwilio){
  const twilio = require('twilio')
  twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
}

let mailer = null
if(hasSmtp){
  const nodemailer = require('nodemailer')
  mailer = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  })
}

async function sendToContact(contact, subject, text){
  const results = []

  if(contact.phone && twilioClient){
    const message = await twilioClient.messages.create({
      body: `${subject}\n\n${text}`,
      from: process.env.TWILIO_FROM_NUMBER,
      to: contact.phone,
    })
    results.push({ type: 'sms', to: contact.phone, sid: message.sid })
  }

  if(contact.email && mailer){
    const info = await mailer.sendMail({
      from: process.env.EMAIL_FROM,
      to: contact.email,
      subject,
      text,
    })
    results.push({ type: 'email', to: contact.email, messageId: info.messageId })
  }

  return results
}

app.get('/api/ping', (req, res) => {
  res.json({ ok: true, ts: Date.now() })
})

app.post('/api/send-alert', async (req, res) => {
  const { contacts, message, location } = req.body
  console.log('Received alert request:')
  console.log(`Message: ${message}`)
  console.log(`Location: ${location}`)
  console.log('Contacts:', Array.isArray(contacts) ? contacts : [])

  if(!hasTwilio && !hasSmtp){
    return res.status(500).json({ ok: false, error: 'No messaging provider configured. Set TWILIO or SMTP env vars.' })
  }

  if(!Array.isArray(contacts) || contacts.length === 0){
    return res.status(400).json({ ok: false, error: 'No contacts provided. Add emergency contacts with email or phone.' })
  }

  const subject = 'DriveMate emergency alert'
  const body = `${message}\nLocation: ${location}`
  const sendResults = []

  for(const contact of contacts){
    try {
      const result = await sendToContact(contact, subject, body)
      if(result.length > 0){
        sendResults.push({ contact, result })
      }
    } catch(err){
      console.error('Failed to send to contact', contact, err)
      sendResults.push({ contact, error: err.message || String(err) })
    }
  }

  return res.json({ ok: true, message: 'Alert request processed.', details: sendResults })
})

const server = app.listen(3001, () => console.log('DriveMate simulator server running on :3001'))

const wss = new WebSocketServer({ server })

wss.on('connection', (ws) => {
  console.log('ws client connected')
  const iv = setInterval(()=>{
    const telemetry = {
      ts: Date.now(),
      socTemp: 40 + Math.round(Math.random()*10),
      cpuLoad: Math.round(Math.random()*80),
      voltage: (4.9 + Math.random()*0.3).toFixed(2)
    }
    ws.send(JSON.stringify(telemetry))
  }, 2000)

  ws.on('close', ()=> clearInterval(iv))
})
