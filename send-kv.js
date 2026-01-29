
import nodemailer from "nodemailer"
import formidable from "formidable"
import fs from "fs"

export const config = {
  api: { bodyParser: false },
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).end("Method Not Allowed")
  }

  const form = formidable()

  form.parse(req, async (err, fields, files) => {
    if (err) {
      return res.status(500).json({ error: "Upload failed" })
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    })

    await transporter.sendMail({
      from: `"KV Validator" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER,
      subject: "New KV Submission",
      text: `
Name: ${fields.name}
Email: ${fields.email}

Message:
${fields.message}
      `,
      attachments: files.file
        ? [
            {
              filename: files.file.originalFilename,
              content: fs.readFileSync(files.file.filepath),
            },
          ]
        : [],
    })

    res.status(200).json({ success: true })
  })
}
