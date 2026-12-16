interface EmailOptions {
  to: string
  subject: string
  html: string
}

/*
 * SMTP alternative (kept for hosts that allow outbound SMTP connections):
 *
 * import nodemailer from "nodemailer"
 *
 * const transporter = nodemailer.createTransport({
 *   host: process.env.EMAIL_HOST,
 *   port: Number(process.env.EMAIL_PORT),
 *   secure: Number(process.env.EMAIL_PORT) === 465,
 *   auth: {
 *     user: process.env.EMAIL_USER,
 *     pass: process.env.EMAIL_PASS,
 *   },
 * })
 *
 * Render blocks outbound SMTP ports 25, 465, and 587, which caused the
 * Gmail SMTP connection to time out in production. This SMTP code can be
 * restored on a hosting provider that permits the selected SMTP port.
 * For Render, use an email provider's HTTPS API instead.
 */


const sendEmail = async (options: EmailOptions): Promise<void> => {
  const apiKey = process.env.BREVO_API_KEY
  const senderEmail = process.env.EMAIL_FROM

  if (!apiKey || !senderEmail) {
    throw new Error("Email is not configured. Set BREVO_API_KEY and EMAIL_FROM.")
  }

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": apiKey,
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({
      sender: { name: "Nexus", email: senderEmail },
      to: [{ email: options.to }],
      subject: options.subject,
      htmlContent: options.html,
    }),
  })

  if (!response.ok) {
    const details = await response.text()
    throw new Error(`Brevo email request failed (${response.status}): ${details}`)
  }
}

/*
 * SMTP send alternative for a host that permits SMTP:
 *
 * await transporter.sendMail({
 *   from: `"Nexus" <${process.env.EMAIL_USER}>`,
 *   to: options.to,
 *   subject: options.subject,
 *   html: options.html,
 * })
 */

export default sendEmail
