import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

// ── Supabase service-role client (server-side only, for rate limiting) ──
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

// ── IP resolution (X-Forwarded-For is spoofable; combined with UA hash) ──
function resolveClientKey(request: NextRequest): string {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const ua = request.headers.get("user-agent") || "unknown";
  let hash = 0;
  for (let i = 0; i < ua.length; i++) {
    hash = ((hash << 5) - hash + ua.charCodeAt(i)) | 0;
  }
  return `${ip}:${(hash >>> 0).toString(36)}`;
}

// ── Atomic rate limiter (Supabase-backed, upsert) ─────────────────────
async function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): Promise<{ allowed: boolean; retryAfterMs: number }> {
  const now = Date.now();
  const windowStart = now - windowMs;

  // Clean expired entries
  await supabaseAdmin
    .from("rate_limits")
    .delete()
    .eq("key", key)
    .lt("window_start", windowStart);

  // Try to increment existing counter
  const { data: existing } = await supabaseAdmin
    .from("rate_limits")
    .select("count, window_start")
    .eq("key", key)
    .gt("window_start", windowStart)
    .single();

  if (!existing) {
    // Insert new window — upsert to handle race condition
    const { error } = await supabaseAdmin
      .from("rate_limits")
      .upsert({ key, count: 1, window_start: now }, { onConflict: "key" });
    if (error) {
      // Conflict means another request inserted first — re-read
      const { data: retry } = await supabaseAdmin
        .from("rate_limits")
        .select("count, window_start")
        .eq("key", key)
        .gt("window_start", windowStart)
        .single();
      if (retry && retry.count >= maxRequests) {
        return { allowed: false, retryAfterMs: retry.window_start + windowMs - now };
      }
    }
    return { allowed: true, retryAfterMs: 0 };
  }

  if (existing.count >= maxRequests) {
    const retryAfterMs = existing.window_start + windowMs - now;
    return { allowed: false, retryAfterMs: Math.max(retryAfterMs, 0) };
  }

  // Atomic increment — use Supabase RPC or update with count check
  const { error: updateError } = await supabaseAdmin
    .from("rate_limits")
    .update({ count: existing.count + 1 })
    .eq("key", key)
    .eq("window_start", existing.window_start)
    .lt("count", maxRequests);

  if (updateError) {
    // Likely race condition — another request won the increment
    return { allowed: false, retryAfterMs: 1000 };
  }

  return { allowed: true, retryAfterMs: 0 };
}

// ── Account lockout with exponential backoff ───────────────────────────
function encodeEmailForLockout(email: string): string {
  return Buffer.from(email.toLowerCase().trim()).toString("base64url");
}

export async function checkLoginLockout(email: string, _ip: string): Promise<{ allowed: boolean; retryAfterMs: number }> {
  const now = Date.now();
  const lockoutKey = `lockout:${encodeEmailForLockout(email)}`;

  const { data: lockout } = await supabaseAdmin
    .from("rate_limits")
    .select("count, window_start")
    .eq("key", lockoutKey)
    .gt("window_start", now)
    .single();

  if (lockout && lockout.count >= 5) {
    const extraAttempts = lockout.count - 5;
    const lockoutMs = 15 * 60_000 * Math.pow(2, extraAttempts);
    const retryAfterMs = lockout.window_start + lockoutMs - now;
    if (retryAfterMs > 0) {
      return { allowed: false, retryAfterMs };
    }
  }

  return { allowed: true, retryAfterMs: 0 };
}

export async function recordFailedLoginAttempt(email: string, _ip: string): Promise<void> {
  const lockoutKey = `lockout:${encodeEmailForLockout(email)}`;
  const now = Date.now();
  const windowMs = 30 * 60_000;

  const { data: existing } = await supabaseAdmin
    .from("rate_limits")
    .select("count, window_start")
    .eq("key", lockoutKey)
    .gt("window_start", now - windowMs)
    .single();

  if (!existing) {
    await supabaseAdmin.from("rate_limits").insert({
      key: lockoutKey,
      count: 1,
      window_start: now,
    });
  } else {
    await supabaseAdmin
      .from("rate_limits")
      .update({ count: existing.count + 1 })
      .eq("key", lockoutKey)
      .eq("window_start", existing.window_start);
  }
}

export async function clearFailedLoginAttempts(email: string): Promise<void> {
  await supabaseAdmin
    .from("rate_limits")
    .delete()
    .eq("key", `lockout:${encodeEmailForLockout(email)}`);
}

// ── Multi-IP attack detection ──────────────────────────────────────────
export async function checkMultiIpAttack(email: string, currentIp: string): Promise<boolean> {
  const encoded = encodeEmailForLockout(email);
  const { data: attempts } = await supabaseAdmin
    .from("rate_limits")
    .select("key")
    .like("key", `failed_login:${encoded}:%`);

  if (!attempts) return false;

  const uniqueIps = new Set(attempts.map(a => a.key.split(":").pop()));
  uniqueIps.add(currentIp);
  return uniqueIps.size >= 3;
}

export async function recordFailedLoginByIp(email: string, ip: string): Promise<void> {
  const key = `failed_login:${encodeEmailForLockout(email)}:${ip}`;
  const now = Date.now();

  const { data: existing } = await supabaseAdmin
    .from("rate_limits")
    .select("count, window_start")
    .eq("key", key)
    .gt("window_start", now - 3_600_000)
    .single();

  if (!existing) {
    await supabaseAdmin.from("rate_limits").insert({
      key, count: 1, window_start: now,
    });
  } else {
    await supabaseAdmin
      .from("rate_limits")
      .update({ count: existing.count + 1 })
      .eq("key", key)
      .eq("window_start", existing.window_start);
  }
}

// ── Security headers (middleware-level, minimal set) ───────────────────
function addSecurityHeaders(response: NextResponse): NextResponse {
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  response.headers.set(
    "Strict-Transport-Security",
    "max-age=63072000; includeSubDomains; preload"
  );
  return response;
}

// ── Refresh Supabase session from cookie ────────────────────────────
async function refreshSession(request: NextRequest, response: NextResponse) {
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );
  return supabase;
}

// ── Main middleware ──────────────────────────────────────────────────
export async function middleware(request: NextRequest) {
  const rawPathname = request.nextUrl.pathname;
  // M1: Normalize pathname — strip trailing slashes for consistent matching
  const pathname = rawPathname.endsWith("/") && rawPathname.length > 1
    ? rawPathname.slice(0, -1)
    : rawPathname;

  let response = NextResponse.next({ request: { headers: request.headers } });

  response = addSecurityHeaders(response);

  const clientKey = resolveClientKey(request);

  // Login: 10 requests per 15 minutes per client
  if (pathname === "/login" || pathname === "/api/auth/login") {
    const { allowed, retryAfterMs } = await checkRateLimit(`login:${clientKey}`, 10, 900_000);
    if (!allowed) {
      return addSecurityHeaders(
        NextResponse.json(
          { error: "Too many login attempts. Please try again later." },
          {
            status: 429,
            headers: {
              "Retry-After": String(Math.ceil(retryAfterMs / 1000)),
            },
          }
        )
      );
    }
  }

  // Forgot-password: 3 requests per 15 minutes per client
  if (pathname === "/forgot-password") {
    const { allowed, retryAfterMs } = await checkRateLimit(`forgot:${clientKey}`, 3, 900_000);
    if (!allowed) {
      return addSecurityHeaders(
        NextResponse.json(
          { error: "Too many reset attempts. Please try again later." },
          {
            status: 429,
            headers: {
              "Retry-After": String(Math.ceil(retryAfterMs / 1000)),
            },
          }
        )
      );
    }
  }

  // Chat API: 30 requests per 5 minutes per client
  if (pathname === "/api/chat") {
    const { allowed, retryAfterMs } = await checkRateLimit(`chat:${clientKey}`, 30, 300_000);
    if (!allowed) {
      return addSecurityHeaders(
        NextResponse.json(
          { error: "Too many requests. Please slow down." },
          {
            status: 429,
            headers: {
              "Retry-After": String(Math.ceil(retryAfterMs / 1000)),
            },
          }
        )
      );
    }
  }

  // Receipt API: 60 requests per 5 minutes per client
  if (pathname === "/api/receipt") {
    const { allowed, retryAfterMs } = await checkRateLimit(`receipt:${clientKey}`, 60, 300_000);
    if (!allowed) {
      return addSecurityHeaders(
        NextResponse.json(
          { error: "Too many requests. Please slow down." },
          {
            status: 429,
            headers: {
              "Retry-After": String(Math.ceil(retryAfterMs / 1000)),
            },
          }
        )
      );
    }
  }

  // ── Auth-gated routes ──────────────────────────────────────────
  const isDashboardRoute = pathname.startsWith("/dashboard");
  const isAdminRoute = pathname.startsWith("/admin");
  const isApiRoute = pathname.startsWith("/api/");
  const isPublicApiRoute = pathname === "/api/auth/check-role" || pathname === "/api/auth/check-lockout" || pathname === "/api/audit/login";

  if (isDashboardRoute || isAdminRoute || (isApiRoute && !isPublicApiRoute)) {
    const supabase = await refreshSession(request, response);

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      if (isApiRoute) {
        return NextResponse.json(
          { error: "Unauthorized" },
          { status: 401 }
        );
      }
      const redirectTarget = isAdminRoute ? "/admin" : "/login";
      const url = new URL(redirectTarget, request.url);
      if (!isAdminRoute) url.searchParams.set("redirect", pathname);
      return NextResponse.redirect(url);
    }

    if (isAdminRoute) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (profile?.role !== "admin") {
        if (isApiRoute) {
          return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }
        return NextResponse.redirect(new URL("/admin", request.url));
      }
    }
  }

  if (pathname.startsWith("/api/admin")) {
    const supabase = await refreshSession(request, response);
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profile?.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/admin/:path*",
    "/api/chat",
    "/api/auth/:path*",
    "/api/admin/:path*",
    "/api/audit/:path*",
    "/login",
    "/signup",
    "/forgot-password",
    "/reset-password",
  ],
};
