import nodemailer from "nodemailer"

// This util allows us to send email 

interface EmailOptions {
  to: string
  subject: string
  html: string
}

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST as string,
  port: Number(process.env.EMAIL_PORT),
  auth: {
    user: process.env.EMAIL_USER as string,
    pass: process.env.EMAIL_PASS as string,
  },
})

const sendEmail = async (options: EmailOptions): Promise<void> => {    //intakes options and returns promise which resolves to void 
  await transporter.sendMail({
    from: `"Nexus" <${process.env.EMAIL_USER}>`,
    to: options.to,
    subject: options.subject,
    html: options.html,
  })
}

export default sendEmail