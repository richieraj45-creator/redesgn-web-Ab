// Called once a day by Vercel Cron (see vercel.json) so the free Supabase
// project that stores contact enquiries sees regular database traffic.
// The public key cannot read any enquiry, so Postgres answers
// "permission denied"; the request still reaches the database.
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  const url = process.env.REACT_APP_SUPABASE_URL;
  const key = process.env.REACT_APP_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return res.status(503).json({ ok: false, code: "not_configured" });

  try {
    const reply = await fetch(`${url}/rest/v1/enquiries?select=id&limit=1`, {
      headers: { apikey: key },
      signal: AbortSignal.timeout(8000),
    });
    const body = await reply.json().catch(() => null);
    // Both answers come from the database itself. Nothing from it is returned.
    const reached = reply.ok || body?.code === "42501";
    return res.status(reached ? 200 : 502).json({ ok: reached });
  } catch {
    return res.status(502).json({ ok: false });
  }
};
