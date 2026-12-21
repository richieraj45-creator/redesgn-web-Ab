// Shared checks for the form endpoints. Files in _lib are not exposed as routes.

// Only accept posts sent by a page on this same site.
function sameOrigin(req) {
  try {
    return new URL(req.headers.origin).host === req.headers.host;
  } catch {
    return false;
  }
}

const isEmail = (value) =>
  typeof value === "string" && value.length <= 254 && /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(value);

// One line of text, trimmed and capped, safe to use in an email subject.
const line = (value, max) => String(value ?? "").replace(/[\r\n\t]+/g, " ").trim().slice(0, max);

function readBody(req) {
  try {
    return req.body && typeof req.body === "object" ? req.body : {};
  } catch {
    return {};
  }
}

module.exports = { sameOrigin, isEmail, line, readBody };
