/**
 * Cloudflare Worker: GitHub OAuth Proxy for Decap CMS
 * Handles Decap CMS popup GitHub OAuth flow with CSRF state verification
 * and strict origin allowlisting.
 */

const TOKEN_COOKIE_NAME = "cms_github_token";
const STATE_COOKIE_NAME = "cms_oauth_state";
const TOKEN_MAX_AGE = 2592000; // 30 days
const STATE_MAX_AGE = 600; // 10 minutes
const USER_AGENT = "berezne-pamyataye-oauth-proxy";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const allowedOrigins = getAllowedOrigins(env, url);
    const corsHeaders = buildCorsHeaders(request, allowedOrigins);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    try {
      if (path === "/oauth/start") {
        return handleOAuthStart(request, env, url);
      } else if (path === "/oauth/callback") {
        return handleOAuthCallback(request, env, url, allowedOrigins);
      } else if (path === "/oauth/token") {
        return handleGetToken(request, corsHeaders);
      } else if (path === "/oauth/logout") {
        return handleLogout(url, corsHeaders);
      }

      return new Response("Not Found", { status: 404, headers: corsHeaders });
    } catch (error) {
      console.error("OAuth proxy error:", error);
      return new Response(JSON.stringify({ error: error.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
  },
};

function getAllowedOrigins(env, url) {
  const raw = env?.ALLOWED_ORIGINS;
  if (typeof raw === "string" && raw.trim().length > 0) {
    const origins = raw
      .split(",")
      .map(s => s.trim().replace(/\/+$/, ""))
      .filter(Boolean);
    if (origins.length > 0) return origins;
  }
  return [url.origin];
}

function buildCorsHeaders(request, allowedOrigins) {
  const origin = request.headers.get("Origin");
  const headers = {
    "Vary": "Origin",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
  };
  if (origin && allowedOrigins.includes(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Access-Control-Allow-Credentials"] = "true";
  }
  return headers;
}

function buildCookie(name, value, { maxAge, path, url }) {
  const secure = url.protocol === "http:" ? "" : "; Secure";
  return `${name}=${value}; HttpOnly${secure}; SameSite=Lax; Path=${path}; Max-Age=${maxAge}`;
}

function extractCookie(cookieHeader, name) {
  if (!cookieHeader) return null;
  const cookies = cookieHeader.split(";").map(c => c.trim());
  const prefix = `${name}=`;
  for (const cookie of cookies) {
    if (cookie.startsWith(prefix)) {
      return cookie.substring(prefix.length);
    }
  }
  return null;
}

function timingSafeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function generateState() {
  const array = new Uint8Array(16);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, "0")).join("");
}

function safeJsonForScript(value) {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

function renderPopupResponse(status, payload, allowedOrigins, { cookies = [], httpStatus = 200 } = {}) {
  const safeOrigins = safeJsonForScript(allowedOrigins);
  const safeStatus = safeJsonForScript(status);
  const safePayload = safeJsonForScript(payload);

  const html = `<!DOCTYPE html>
<html lang="uk">
<head>
  <meta charset="utf-8">
  <title>Авторизація GitHub</title>
</head>
<body>
  <p>Завершення авторизації…</p>
  <script>
    (function() {
      var allowedOrigins = ${safeOrigins};
      var status = ${safeStatus};
      var payload = ${safePayload};
      var message = "authorization:github:" + status + ":" + JSON.stringify(payload);

      function receiveMessage(event) {
        if (allowedOrigins.indexOf(event.origin) === -1) return;
        window.removeEventListener("message", receiveMessage, false);
        event.source.postMessage(message, event.origin);
        window.close();
      }

      if (!window.opener) {
        document.body.textContent = "Не вдалося передати результат авторизації: батьківське вікно недоступне.";
        return;
      }

      window.addEventListener("message", receiveMessage, false);
      window.opener.postMessage("authorizing:github", "*");
    })();
  </script>
</body>
</html>`;

  const headers = new Headers({
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-store",
  });
  for (const cookie of cookies) {
    headers.append("Set-Cookie", cookie);
  }
  return new Response(html, { status: httpStatus, headers });
}

async function handleOAuthStart(request, env, url) {
  const state = generateState();
  const redirectUri = `${url.origin}/oauth/callback`;
  const stateCookie = buildCookie(STATE_COOKIE_NAME, state, {
    maxAge: STATE_MAX_AGE,
    path: "/oauth/callback",
    url,
  });

  const params = new URLSearchParams({
    client_id: env.GITHUB_CLIENT_ID,
    redirect_uri: redirectUri,
    scope: "repo",
    state,
  });

  const githubAuthUrl = `https://github.com/login/oauth/authorize?${params.toString()}`;
  const headers = new Headers({
    "Location": githubAuthUrl,
    "Cache-Control": "no-store",
  });
  headers.append("Set-Cookie", stateCookie);
  return new Response(null, { status: 302, headers });
}

async function handleOAuthCallback(request, env, url, allowedOrigins) {
  const clearStateCookie = buildCookie(STATE_COOKIE_NAME, "", {
    maxAge: 0,
    path: "/oauth/callback",
    url,
  });

  const error = url.searchParams.get("error");
  if (error) {
    const description = url.searchParams.get("error_description") || error;
    return renderPopupResponse("error", { error: description }, allowedOrigins, {
      cookies: [clearStateCookie],
      httpStatus: 400,
    });
  }

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookieState = extractCookie(request.headers.get("Cookie"), STATE_COOKIE_NAME);

  if (!code) {
    return renderPopupResponse("error", { error: "missing_code" }, allowedOrigins, {
      cookies: [clearStateCookie],
      httpStatus: 400,
    });
  }

  if (!state || !cookieState || !timingSafeEqual(state, cookieState)) {
    return renderPopupResponse("error", { error: "invalid_state" }, allowedOrigins, {
      cookies: [clearStateCookie],
      httpStatus: 400,
    });
  }

  const redirectUri = `${url.origin}/oauth/callback`;

  const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: {
      "Accept": "application/json",
      "Content-Type": "application/json",
      "User-Agent": USER_AGENT,
    },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: redirectUri,
    }),
  });

  const tokenData = await tokenResponse.json();

  if (!tokenResponse.ok || tokenData.error || !tokenData.access_token) {
    console.error("Token exchange error:", tokenData);
    return renderPopupResponse(
      "error",
      { error: tokenData.error_description || tokenData.error || "token_exchange_failed" },
      allowedOrigins,
      { cookies: [clearStateCookie], httpStatus: 400 }
    );
  }

  const accessToken = tokenData.access_token;
  const tokenCookie = buildCookie(TOKEN_COOKIE_NAME, accessToken, {
    maxAge: TOKEN_MAX_AGE,
    path: "/",
    url,
  });

  return renderPopupResponse(
    "success",
    { token: accessToken, provider: "github" },
    allowedOrigins,
    { cookies: [tokenCookie, clearStateCookie] }
  );
}

async function handleGetToken(request, corsHeaders) {
  const token = extractCookie(request.headers.get("Cookie"), TOKEN_COOKIE_NAME);

  if (!token) {
    return new Response(JSON.stringify({ authenticated: false }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const verifyResponse = await fetch("https://api.github.com/user", {
    headers: {
      "Authorization": `Bearer ${token}`,
      "Accept": "application/vnd.github.v3+json",
      "User-Agent": USER_AGENT,
    },
  });

  if (!verifyResponse.ok) {
    return new Response(JSON.stringify({ authenticated: false }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const user = await verifyResponse.json();

  return new Response(
    JSON.stringify({
      authenticated: true,
      token,
      user: {
        login: user.login,
        name: user.name,
        avatar_url: user.avatar_url,
      },
    }),
    { headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
}

async function handleLogout(url, corsHeaders) {
  const clearTokenCookie = buildCookie(TOKEN_COOKIE_NAME, "", {
    maxAge: 0,
    path: "/",
    url,
  });
  return new Response(null, {
    status: 302,
    headers: {
      ...corsHeaders,
      "Set-Cookie": clearTokenCookie,
      "Location": "/admin/",
    },
  });
}
