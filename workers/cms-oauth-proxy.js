/**
 * Cloudflare Worker: GitHub OAuth Proxy for Decap CMS
 * Handles GitHub OAuth flow, token exchange, and secure token storage
 */

const COOKIE_NAME = "cms_github_token";
const COOKIE_OPTIONS = "HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=2592000"; // 30 days

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;

    // CORS headers
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Access-Control-Max-Age": "86400",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    try {
      if (path === "/oauth/start") {
        return handleOAuthStart(request, env, corsHeaders);
      } else if (path === "/oauth/callback") {
        return handleOAuthCallback(request, env, corsHeaders);
      } else if (path === "/oauth/token") {
        return handleGetToken(request, env, corsHeaders);
      } else if (path === "/oauth/logout") {
        return handleLogout(corsHeaders);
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

async function handleOAuthStart(request, env, corsHeaders) {
  const url = new URL(request.url);
  const redirectUri = `${url.origin}/oauth/callback`;

  const params = new URLSearchParams({
    client_id: env.GITHUB_CLIENT_ID,
    redirect_uri: redirectUri,
    scope: "repo",
    state: generateState(),
  });

  const githubAuthUrl = `https://github.com/login/oauth/authorize?${params.toString()}`;

  return Response.redirect(githubAuthUrl, 302);
}

async function handleOAuthCallback(request, env, corsHeaders) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const error = url.searchParams.get("error");

  if (error) {
    return redirectToAdmin(`/admin/#/error?message=${encodeURIComponent(error)}`, corsHeaders);
  }

  if (!code) {
    return redirectToAdmin("/admin/#/error?message=missing_code", corsHeaders);
  }

  const redirectUri = `${url.origin}/oauth/callback`;

  // Exchange code for access token
  const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: {
      "Accept": "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: redirectUri,
    }),
  });

  const tokenData = await tokenResponse.json();

  if (tokenData.error) {
    console.error("Token exchange error:", tokenData);
    return redirectToAdmin(`/admin/#/error?message=${encodeURIComponent(tokenData.error_description || tokenData.error)}`, corsHeaders);
  }

  const accessToken = tokenData.access_token;

  // Store token in secure HTTP-only cookie
  const cookie = `${COOKIE_NAME}=${accessToken}; ${COOKIE_OPTIONS}`;

  return redirectToAdmin("/admin/", corsHeaders, cookie);
}

async function handleGetToken(request, env, corsHeaders) {
  // Read token from cookie
  const cookieHeader = request.headers.get("Cookie") || "";
  const token = extractTokenFromCookie(cookieHeader);

  if (!token) {
    return new Response(JSON.stringify({ authenticated: false }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  // Verify token is still valid by making a test API call
  const verifyResponse = await fetch("https://api.github.com/user", {
    headers: {
      "Authorization": `Bearer ${token}`,
      "Accept": "application/vnd.github.v3+json",
    },
  });

  if (!verifyResponse.ok) {
    return new Response(JSON.stringify({ authenticated: false }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const user = await verifyResponse.json();

  return new Response(JSON.stringify({
    authenticated: true,
    token,
    user: {
      login: user.login,
      name: user.name,
      avatar_url: user.avatar_url,
    },
  }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function handleLogout(corsHeaders) {
  const cookie = `${COOKIE_NAME}=; ${COOKIE_OPTIONS}; Max-Age=0`;
  return new Response(null, {
    status: 302,
    headers: {
      ...corsHeaders,
      "Set-Cookie": cookie,
      "Location": "/admin/",
    },
  });
}

function generateState() {
  const array = new Uint8Array(16);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, "0")).join("");
}

function extractTokenFromCookie(cookieHeader) {
  const cookies = cookieHeader.split(";").map(c => c.trim());
  for (const cookie of cookies) {
    if (cookie.startsWith(`${COOKIE_NAME}=`)) {
      return cookie.substring(COOKIE_NAME.length + 1);
    }
  }
  return null;
}

function redirectToAdmin(location, corsHeaders, cookie = null) {
  const headers = {
    ...corsHeaders,
    "Location": location,
  };
  if (cookie) {
    headers["Set-Cookie"] = cookie;
  }
  return new Response(null, { status: 302, headers });
}