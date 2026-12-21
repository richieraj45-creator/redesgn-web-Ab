// Career applications: emails the details and CV to HR through Sender's SMTP.
// Set in Vercel: SENDER_SMTP_USER, SENDER_SMTP_PASS, CAREERS_FROM_EMAIL
// (an address on a domain verified in Sender). CAREERS_TO_EMAIL is optional.
// Nothing is stored on the server.
const nodemailer = require("nodemailer");
const { sameOrigin, isEmail, line, readBody } = require("./_lib/common");

// Vercel caps a request at 4.5 MB and base64 adds a third.
const MAX_CV_BYTES = 3 * 1024 * 1024;

// Extension, content type and the first bytes a real file of that type has.
const CV_TYPES = {
  pdf: ["application/pdf", [0x25, 0x50, 0x44, 0x46]],
  doc: ["application/msword", [0xd0, 0xcf, 0x11, 0xe0]],
  docx: ["application/vnd.openxmlformats-officedocument.wordprocessingml.document", [0x50, 0x4b]],
};

function mailSettings() {
  const { SENDER_SMTP_USER: user, SENDER_SMTP_PASS: pass, CAREERS_FROM_EMAIL: from } = process.env;
  if (!user || !pass || !from) return null;
  return {
    user,
    pass,
    from,
    to: process.env.CAREERS_TO_EMAIL || "hr@crpl.co.in",
    host: process.env.SENDER_SMTP_HOST || "smtp.sender.net",
    port: Number(process.env.SENDER_SMTP_PORT || 587),
  };
}

function readCv(cv) {
  const name = line(cv?.name, 120).replace(/[^\p{L}\p{N} ._()-]/gu, "_");
  const type = CV_TYPES[name.split(".").pop().toLowerCase()];
  if (!type || typeof cv.data !== "string") return null;
  const content = Buffer.from(cv.data, "base64");
  if (!content.length || content.length > MAX_CV_BYTES) return null;
  if (!type[1].every((byte, i) => content[i] === byte)) return null;
  return { filename: name, contentType: type[0], content };
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const settings = mailSettings();

  // The page asks this to decide whether it can send directly.
  if (req.method === "GET") return res.status(200).json({ configured: Boolean(settings) });
  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ ok: false });
  }
  if (!sameOrigin(req)) return res.status(403).json({ ok: false });
  if (!settings) return res.status(503).json({ ok: false, code: "not_configured" });

  const body = readBody(req);
  // Hidden field that only a bot fills in.
  if (body.website) return res.status(200).json({ ok: true });

  const name = line(body.name, 100);
  const email = line(body.email, 254);
  const phone = line(body.phone, 30);
  const role = line(body.role, 120);
  const message = String(body.message ?? "").trim().slice(0, 1000);
  const cv = readCv(body.cv);

  if (!name || !role || !isEmail(email) || !/^[+()\d\s-]{6,}$/.test(phone) || !cv) {
    return res.status(400).json({ ok: false, code: "invalid" });
  }

  const local = settings.host === "127.0.0.1";
  const transport = nodemailer.createTransport({
    host: settings.host,
    port: settings.port,
    secure: settings.port === 465,
    requireTLS: !local,
    ignoreTLS: local,
    auth: { user: settings.user, pass: settings.pass },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 15000,
  });

  try {
    await transport.sendMail({
      from: { name: "Askaran Binjraj Careers", address: settings.from },
      to: settings.to,
      replyTo: { name, address: email },
      subject: `Career application: ${role} - ${name}`,
      text: [
        "New application from the careers page of askaranbinjraj.com.",
        "",
        `Name: ${name}`,
        `Email: ${email}`,
        `Phone: ${phone}`,
        `Role: ${role}`,
        "",
        "Introduction:",
        message || "(Not provided)",
        "",
        "The CV is attached. Reply to this email to answer the applicant.",
      ].join("\n"),
      attachments: [cv],
    });
    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error("careers email failed", error.code || error.message);
    return res.status(502).json({ ok: false });
  }
};
