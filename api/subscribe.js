// Newsletter signup: saves the address to Sender (sender.net).
// Set in Vercel: SENDER_API_TOKEN (required), SENDER_GROUP_ID (optional).
const { sameOrigin, isEmail, line, readBody } = require("./_lib/common");

const API = () => process.env.SENDER_API_URL || "https://api.sender.net/v2";

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false });
  }
  if (!sameOrigin(req)) return res.status(403).json({ ok: false });

  const token = process.env.SENDER_API_TOKEN;
  if (!token) return res.status(503).json({ ok: false, code: "not_configured" });

  const email = line(readBody(req).email, 254).toLowerCase();
  if (!isEmail(email)) return res.status(400).json({ ok: false, code: "invalid_email" });

  const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json", Accept: "application/json" };
  const group = process.env.SENDER_GROUP_ID;

  try {
    const created = await fetch(`${API()}/subscribers`, {
      method: "POST",
      headers,
      body: JSON.stringify(group ? { email, groups: [group] } : { email }),
    });
    if (created.ok) return res.status(200).json({ ok: true });

    // Already on the list counts as success.
    const existing = await fetch(`${API()}/subscribers/${encodeURIComponent(email)}`, { headers });
    if (existing.ok) return res.status(200).json({ ok: true });

    console.error("newsletter signup failed", created.status);
    return res.status(502).json({ ok: false });
  } catch (error) {
    console.error("newsletter signup failed", error.message);
    return res.status(502).json({ ok: false });
  }
};
