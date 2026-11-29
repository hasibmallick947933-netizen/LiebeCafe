const crypto = require("crypto");

const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

function getSecret() {
  return (
    process.env.ADMIN_AUTH_SECRET ||
    "liebe-cafe-dev-signing-secret-change-in-production"
  );
}

function getExpectedPassword() {
  return process.env.ADMIN_PASSWORD || "Liebe@2026";
}

function signPayload(payload) {
  return crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("hex");
}

function createAdminToken() {
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  const payload = `admin:${expiresAt}`;
  const sig = signPayload(payload);
  return `${payload}.${sig}`;
}

function verifyAdminToken(token) {
  if (!token || typeof token !== "string") return false;
  const lastDot = token.lastIndexOf(".");
  if (lastDot === -1) return false;

  const payload = token.slice(0, lastDot);
  const sig = token.slice(lastDot + 1);
  const parts = payload.split(":");
  if (parts.length !== 2 || parts[0] !== "admin") return false;

  const expiresAt = Number(parts[1]);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) return false;

  const expectedSig = signPayload(payload);
  const sigBuf = Buffer.from(sig, "utf8");
  const expBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expBuf.length) return false;

  return crypto.timingSafeEqual(sigBuf, expBuf);
}

function verifyAdminPassword(input) {
  if (!input || typeof input !== "string") return false;
  const inputHash = crypto.createHash("sha256").update(input).digest();
  const expectedHash = crypto
    .createHash("sha256")
    .update(getExpectedPassword())
    .digest();
  return crypto.timingSafeEqual(inputHash, expectedHash);
}

function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : null;

  if (!verifyAdminToken(token)) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized. Admin authentication required.",
    });
  }

  next();
}

module.exports = {
  createAdminToken,
  verifyAdminToken,
  verifyAdminPassword,
  requireAdmin,
};
