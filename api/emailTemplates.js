const inbox = 'nithin.sivan.1990@gmail.com'

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character])
}

function emailLayout({ preheader, command, title, intro, details, actionLabel, actionHref }) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeHtml(title)} — Nithin.N.S</title>
  </head>
  <body style="margin:0;padding:0;background:#090f19;color:#eef6fb;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${escapeHtml(preheader)}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;background:#090f19;">
      <tr><td align="center" style="padding:32px 16px 42px;">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;border-collapse:collapse;">
          <tr><td style="padding:0 0 22px;">
            <span style="font:700 20px 'JetBrains Mono',Consolas,'Courier New',monospace;color:#73e0ed;letter-spacing:-1px;">&lt;N /&gt;</span>
            <span style="padding-left:12px;font:700 15px 'JetBrains Mono',Consolas,'Courier New',monospace;color:#eef6fb;">Nithin.N.S</span>
          </td></tr>
          <tr><td style="border:1px solid #27364a;background:#111d2d;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
              <tr><td style="padding:34px 34px 0;">
                <p style="margin:0 0 18px;font:600 11px/1.5 'JetBrains Mono',Consolas,'Courier New',monospace;letter-spacing:1px;color:#73e0ed;">// PORTFOLIO / CONTACT</p>
                <p style="margin:0 0 14px;font:500 13px/1.5 'JetBrains Mono',Consolas,'Courier New',monospace;color:#a7b9c8;"><span style="color:#73e0ed;">$</span> ${escapeHtml(command)}</p>
                <h1 style="margin:0 0 20px;font:700 32px/1.2 'Manrope',Arial,sans-serif;letter-spacing:-1px;color:#eef6fb;">${escapeHtml(title)}</h1>
                <p style="margin:0 0 27px;font:400 15px/1.75 'Manrope',Arial,sans-serif;color:#a7b9c8;">${intro}</p>
              </td></tr>
              <tr><td style="padding:0 34px;">${details}</td></tr>
              <tr><td style="padding:28px 34px 36px;">
                <a href="${escapeHtml(actionHref)}" style="display:inline-block;padding:14px 19px;background:#73e0ed;color:#071521;text-decoration:none;font:700 12px/1.4 'JetBrains Mono',Consolas,'Courier New',monospace;">${escapeHtml(actionLabel)} &nbsp;↗</a>
              </td></tr>
            </table>
          </td></tr>
          <tr><td style="padding:22px 2px 0;border-top:1px solid #27364a;">
            <p style="margin:0 0 8px;font:500 11px/1.6 'JetBrains Mono',Consolas,'Courier New',monospace;color:#73e0ed;">&lt;N /&gt; &nbsp; Nithin.N.S</p>
            <p style="margin:0;font:400 12px/1.6 'Manrope',Arial,sans-serif;color:#8097a8;">Full-stack web development · ${inbox}</p>
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`
}

function detailRow(label, value) {
  return `<tr>
    <td style="width:76px;padding:10px 10px 10px 0;vertical-align:top;font:500 11px/1.5 'JetBrains Mono',Consolas,'Courier New',monospace;color:#8097a8;">${escapeHtml(label)}</td>
    <td style="padding:10px 0;vertical-align:top;font:500 14px/1.55 'Manrope',Arial,sans-serif;color:#eef6fb;overflow-wrap:anywhere;">${escapeHtml(value)}</td>
  </tr>`
}

export function adminEmail({ name, email, projectType, message }) {
  const safeMessage = escapeHtml(message).replace(/\r\n|\r|\n/g, '<br>')
  const details = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border:1px solid #27364a;background:#0c1624;">
    <tr><td style="padding:18px 22px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
        ${detailRow('NAME', name)}
        ${detailRow('EMAIL', email)}
        ${detailRow('PROJECT', projectType)}
      </table>
      <p style="margin:18px 0 9px;padding-top:20px;border-top:1px solid #27364a;font:500 11px/1.5 'JetBrains Mono',Consolas,'Courier New',monospace;color:#8097a8;">MESSAGE</p>
      <p style="margin:0;font:400 14px/1.75 'Manrope',Arial,sans-serif;color:#eef6fb;overflow-wrap:anywhere;">${safeMessage}</p>
    </td></tr>
  </table>`
  return {
    subject: `Portfolio enquiry: ${projectType} — ${name.replace(/[\r\n]/g, ' ')}`,
    text: `New portfolio enquiry\n\nName: ${name}\nEmail: ${email}\nProject type: ${projectType}\n\nMessage:\n${message}\n\nReply to: ${email}`,
    html: emailLayout({
      preheader: `New ${projectType} enquiry from ${name}`,
      command: 'new-enquiry --received',
      title: 'A new project enquiry.',
      intro: 'Someone has reached out through your portfolio. Here are the details:',
      details,
      actionLabel: 'Reply to client',
      actionHref: `mailto:${encodeURIComponent(email)}`,
    }),
  }
}

export function clientEmail({ name, projectType }) {
  const firstName = name.split(/\s+/)[0]
  const details = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border:1px solid #27364a;background:#0c1624;">
    <tr><td style="padding:20px 22px;">
      <p style="margin:0 0 7px;font:500 11px/1.5 'JetBrains Mono',Consolas,'Courier New',monospace;color:#8097a8;">YOUR PROJECT TYPE</p>
      <p style="margin:0;font:600 16px/1.5 'Manrope',Arial,sans-serif;color:#73e0ed;">${escapeHtml(projectType)}</p>
    </td></tr>
  </table>`
  return {
    subject: 'Thanks for reaching out — Nithin.N.S',
    text: `Hi ${firstName},\n\nThanks for reaching out about your ${projectType.toLowerCase()} project. Your message has arrived in my inbox. I’ll read it and reply personally.\n\nIf you have anything to add, you can reply to this email.\n\nNithin.N.S\n${inbox}`,
    html: emailLayout({
      preheader: 'Your message has arrived in my inbox. Thank you for reaching out.',
      command: 'message --delivered',
      title: 'Thanks for reaching out.',
      intro: `Hi ${escapeHtml(firstName)},<br><br>Thanks for getting in touch. Your message has arrived in my inbox. I’ll read it and reply personally.`,
      details,
      actionLabel: 'Add to your message',
      actionHref: `mailto:${inbox}`,
    }),
  }
}
