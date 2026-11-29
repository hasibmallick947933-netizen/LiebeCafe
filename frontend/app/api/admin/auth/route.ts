import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

const COOKIE_NAME = "liebe_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

function getSecret(): string {
  return (
    process.env.ADMIN_AUTH_SECRET ||
    "liebe-cafe-dev-signing-secret-change-in-production"
  );
}

function getExpectedPassword(): string {
  return process.env.ADMIN_PASSWORD || "Liebe@2026";
}

function signPayload(payload: string): string {
  return crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("hex");
}

function createSessionToken(): string {
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const payload = `admin:${expiresAt}`;
  const sig = signPayload(payload);
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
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

function safeComparePasswords(input: string, expected: string): boolean {
  const inputHash = crypto.createHash("sha256").update(input).digest();
  const expectedHash = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(inputHash, expectedHash);
}

export async function GET(req: NextRequest) {
  const token = req.cookies.get(COOKIE_NAME)?.value;
  if (!token) {
    return NextResponse.json({ authenticated: false });
  }

  // Verify against local secret first
  if (verifySessionToken(token)) {
    return NextResponse.json({ authenticated: true, token });
  }

  // If Render backend URL is configured, verify cookie token against backend
  const backendUrl = process.env.NEXT_PUBLIC_API_URL;
  if (backendUrl) {
    try {
      const verifyRes = await fetch(`${backendUrl.replace(/\/$/, "")}/admin/verify`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (verifyRes.ok) {
        return NextResponse.json({ authenticated: true, token });
      }
    } catch {
      // ignore fallback
    }
  }

  return NextResponse.json({ authenticated: false });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const password = typeof body?.password === "string" ? body.password : "";
    if (!password) {
      return NextResponse.json(
        { authenticated: false, message: "Please enter the admin password." },
        { status: 400 }
      );
    }

    let token: string | null = null;
    const backendUrl = process.env.NEXT_PUBLIC_API_URL;

    // Authenticate with Render backend if configured
    if (backendUrl) {
      try {
        const apiRes = await fetch(`${backendUrl.replace(/\/$/, "")}/admin/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password }),
        });
        if (apiRes.ok) {
          const apiData = await apiRes.json();
          if (apiData?.authenticated && apiData?.token) {
            token = apiData.token;
          }
        } else if (apiRes.status === 401) {
          return NextResponse.json(
            { authenticated: false, message: "Invalid admin password." },
            { status: 401 }
          );
        }
      } catch {
        // Fallback to Next.js local verification if backend is waking up
      }
    }

    if (!token) {
      if (!safeComparePasswords(password, getExpectedPassword())) {
        return NextResponse.json(
          { authenticated: false, message: "Invalid admin password." },
          { status: 401 }
        );
      }
      token = createSessionToken();
    }

    const res = NextResponse.json({ authenticated: true, token });
    const isHttps =
      req.nextUrl.protocol === "https:" ||
      req.headers.get("x-forwarded-proto") === "https";

    res.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: Math.floor(SESSION_TTL_MS / 1000),
    });

    return res;
  } catch {
    return NextResponse.json(
      { authenticated: false, message: "Invalid request payload." },
      { status: 400 }
    );
  }
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false });
  res.cookies.set(COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
