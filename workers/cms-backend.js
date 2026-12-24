/**
 * Cloudflare Worker: Simple CMS Backend for Berezne Memorial
 * No GitHub OAuth required - admin logs in with shared secret token.
 * Writes defender .md files directly to GitHub via PAT.
 */

const ADMIN_TOKEN_COOKIE = "cms_admin_session";
const SESSION_MAX_AGE = 2592000; // 30 days

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;

    // CORS headers
    const corsHeaders = {
      "Access-Control-Allow-Origin": env.ALLOWED_ORIGIN || url.origin,
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Access-Control-Allow-Credentials": "true",
      "Access-Control-Max-Age": "86400",
    };

    if (method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    // Check auth for all routes except /auth/login and /auth/status
    const isAuthRoute = path === "/auth/login" || path === "/auth/status";
    if (!isAuthRoute) {
      const session = extractSession(request, env);
      if (!session) {
        return new Response(JSON.stringify({ error: "unauthorized" }), {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    try {
      // Auth routes
      if (path === "/auth/login" && method === "POST") {
        return handleLogin(request, env, corsHeaders);
      }
      if (path === "/auth/logout" && method === "POST") {
        return handleLogout(corsHeaders);
      }
      if (path === "/auth/status" && method === "GET") {
        return handleAuthStatus(request, env, corsHeaders);
      }

      // API routes
      if (path.startsWith("/api/defenders")) {
        if (path === "/api/defenders" && method === "GET") {
          return listDefenders(env, corsHeaders);
        }
        if (path === "/api/defenders" && method === "POST") {
          return createDefender(request, env, corsHeaders);
        }
        const slugMatch = path.match(/^\/api\/defenders\/([^/]+)(\/)?$/);
        if (slugMatch) {
          const slug = decodeURIComponent(slugMatch[1]);
          if (method === "GET") {
            return getDefender(slug, env, corsHeaders);
          }
          if (method === "PUT") {
            return updateDefender(request, slug, env, corsHeaders);
          }
          if (method === "DELETE") {
            return deleteDefender(slug, env, corsHeaders);
          }
        }
      }

      if (path === "/api/rebuild" && method === "POST") {
        return triggerRebuild(env, corsHeaders);
      }

      return new Response(JSON.stringify({ error: "not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    } catch (error) {
      console.error("Backend error:", error);
      return new Response(JSON.stringify({ error: error.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
  },
};

/* ── Auth ── */

function extractSession(request, env) {
  const cookie = request.headers.get("Cookie") || "";
  const match = cookie.match(
    new RegExp(`(?:^|; )${ADMIN_TOKEN_COOKIE}=([^;]+)`)
  );
  if (!match) return null;
  const token = match[1];
  // Simple shared-secret check
  const expected = env.ADMIN_SECRET;
  if (!expected || token !== expected) return null;
  return token;
}

async function handleLogin(request, env, corsHeaders) {
  const { token } = await request.json().catch(() => ({}));
  const expected = env.ADMIN_SECRET;
  if (!expected || token !== expected) {
    return new Response(JSON.stringify({ error: "invalid_token" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const cookie = buildCookie(ADMIN_TOKEN_COOKIE, token, {
    maxAge: SESSION_MAX_AGE,
    path: "/",
    url: new URL(request.url),
  });

  return new Response(
    JSON.stringify({ ok: true }),
    {
      status: 200,
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json",
        "Set-Cookie": cookie,
      },
    }
  );
}

function handleLogout(corsHeaders) {
  const cookie = buildCookie(ADMIN_TOKEN_COOKIE, "", {
    maxAge: 0,
    path: "/",
    url: new URL("https://x"),
  });
  return new Response(
    JSON.stringify({ ok: true }),
    {
      status: 200,
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json",
        "Set-Cookie": cookie,
      },
    }
  );
}

async function handleAuthStatus(request, env, corsHeaders) {
  const session = extractSession(request, env);
  return new Response(
    JSON.stringify({ authenticated: !!session }),
    {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    }
  );
}

/* ── Defenders API ── */

async function listDefenders(env, corsHeaders) {
  const files = await githubListFiles(env, "src/content/defenders/");
  const defenders = [];
  for (const file of files) {
    if (!file.name.endsWith(".md")) continue;
    const content = await githubGetFile(env, file.path);
    if (content) {
      const fm = parseFrontmatter(content);
      defenders.push({
        slug: file.name.replace(/\.md$/, ""),
        ...fm,
      });
    }
  }
  defenders.sort((a, b) => (a.surname || "").localeCompare(b.surname || ""));
  return new Response(JSON.stringify(defenders), {
    status: 200,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function getDefender(slug, env, corsHeaders) {
  const content = await githubGetFile(env, `src/content/defenders/${slug}.md`);
  if (!content) {
    return new Response(JSON.stringify({ error: "not found" }), {
      status: 404,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  const fm = parseFrontmatter(content);
  return new Response(
    JSON.stringify({ slug, ...fm }),
    {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    }
  );
}

async function createDefender(request, env, corsHeaders) {
  const data = await request.json().catch(() => ({}));
  const slug = data.slug || generateSlug(data);
  const content = buildDefenderMarkdown(data, slug);

  const ok = await githubPutFile(
    env,
    `src/content/defenders/${slug}.md`,
    content,
    `Create defender: ${data.surname} ${data.givenName} ${data.patronymic}`
  );

  if (!ok) {
    return new Response(JSON.stringify({ error: "failed to write" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  return new Response(
    JSON.stringify({ ok: true, slug }),
    {
      status: 201,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    }
  );
}

async function updateDefender(request, slug, env, corsHeaders) {
  const data = await request.json().catch(() => ({}));
  const content = buildDefenderMarkdown(data, slug);

  const ok = await githubPutFile(
    env,
    `src/content/defenders/${slug}.md`,
    content,
    `Update defender: ${data.surname} ${data.givenName} ${data.patronymic}`
  );

  if (!ok) {
    return new Response(JSON.stringify({ error: "failed to write" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  return new Response(
    JSON.stringify({ ok: true }),
    {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    }
  );
}

async function deleteDefender(slug, env, corsHeaders) {
  const ok = await githubDeleteFile(
    env,
    `src/content/defenders/${slug}.md`,
    `Delete defender: ${slug}`
  );

  if (!ok) {
    return new Response(JSON.stringify({ error: "failed to delete" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  return new Response(
    JSON.stringify({ ok: true }),
    {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    }
  );
}

async function triggerRebuild(env, corsHeaders) {
  // Trigger Cloudflare Pages rebuild via API
  const accountId = env.CLOUDFLARE_ACCOUNT_ID;
  const projectName = env.CLOUDFLARE_PROJECT_NAME || "berezne-pamyataye";
  const apiToken = env.CLOUDFLARE_API_TOKEN;

  if (!accountId || !apiToken) {
    return new Response(
      JSON.stringify({ error: "rebuild not configured" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  try {
    const resp = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/pages/projects/${projectName}/deployments`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      }
    );
    const result = await resp.json();
    return new Response(
      JSON.stringify({ ok: true, deployment: result.result }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
}

/* ── GitHub API helpers ── */

async function githubListFiles(env, dir) {
  const resp = await fetch(
    `https://api.github.com/repos/${env.GITHUB_REPO}/contents/${dir}?ref=master`,
    {
      headers: {
        Authorization: `token ${env.GITHUB_PAT}`,
        "User-Agent": "berezne-pamyataye-cms",
        Accept: "application/vnd.github.v3+json",
      },
    }
  );
  if (!resp.ok) return [];
  return resp.json();
}

async function githubGetFile(env, path) {
  const resp = await fetch(
    `https://api.github.com/repos/${env.GITHUB_REPO}/contents/${path}?ref=master`,
    {
      headers: {
        Authorization: `token ${env.GITHUB_PAT}`,
        "User-Agent": "berezne-pamyataye-cms",
        Accept: "application/vnd.github.v3.raw",
      },
    }
  );
  if (!resp.ok) return null;
  return resp.text();
}

async function githubPutFile(env, path, content, message) {
  // First check if file exists to get SHA
  const headResp = await fetch(
    `https://api.github.com/repos/${env.GITHUB_REPO}/contents/${path}?ref=master`,
    {
      headers: {
        Authorization: `token ${env.GITHUB_PAT}`,
        "User-Agent": "berezne-pamyataye-cms",
        Accept: "application/vnd.github.v3.raw",
      },
    }
  );

  const body = {
    message,
    content: btoa(unescape(encodeURIComponent(content))),
    branch: "master",
  };

  if (headResp.ok) {
    const headData = await headResp.json();
    body.sha = headData.sha;
  }

  const resp = await fetch(
    `https://api.github.com/repos/${env.GITHUB_REPO}/contents/${path}`,
    {
      method: "PUT",
      headers: {
        Authorization: `token ${env.GITHUB_PAT}`,
        "User-Agent": "berezne-pamyataye-cms",
        Accept: "application/vnd.github.v3+json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    }
  );

  return resp.ok;
}

async function githubDeleteFile(env, path, message) {
  const headResp = await fetch(
    `https://api.github.com/repos/${env.GITHUB_REPO}/contents/${path}?ref=master`,
    {
      headers: {
        Authorization: `token ${env.GITHUB_PAT}`,
        "User-Agent": "berezne-pamyataye-cms",
        Accept: "application/vnd.github.v3.raw",
      },
    }
  );

  if (!headResp.ok) return false;

  const headData = await headResp.json();

  const resp = await fetch(
    `https://api.github.com/repos/${env.GITHUB_REPO}/contents/${path}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `token ${env.GITHUB_PAT}`,
        "User-Agent": "berezne-pamyataye-cms",
        Accept: "application/vnd.github.v3+json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message,
        sha: headData.sha,
        branch: "master",
      }),
    }
  );

  return resp.ok;
}

/* ── Frontmatter helpers ── */

function parseFrontmatter(content) {
  const result = {};
  if (!content.startsWith("---\n")) return result;
  const endIdx = content.indexOf("\n---\n", 4);
  if (endIdx === -1) return result;
  const fmText = content.substring(4, endIdx);
  const body = content.substring(endIdx + 5);

  for (const line of fmText.split("\n")) {
    const colonIdx = line.indexOf(":");
    if (colonIdx === -1) continue;
    const key = line.substring(0, colonIdx).trim();
    let val = line.substring(colonIdx + 1).trim();
    // Remove quotes
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    result[key] = val;
  }
  result.body = body.trim();
  return result;
}

function buildDefenderMarkdown(data, slug) {
  const lines = [
    "---",
    `surname: "${data.surname || ""}"`,
    `givenName: "${data.givenName || ""}"`,
    `patronymic: "${data.patronymic || ""}"`,
    `birthDate: "${data.birthDate || ""}"`,
    `deathDate: "${data.deathDate || ""}"`,
    `locality: "${data.locality || ""}"`,
    `hromada: "${data.hromada || ""}"`,
    `rank: "${data.rank || ""}"`,
    `awards: ${JSON.stringify(data.awards || [])}`,
    `burialPlace: "${data.burialPlace || ""}"`,
    `bookPageStart: ${data.bookPageStart || 0}`,
    `bookPageEnd: ${data.bookPageEnd || 0}`,
    `slug: "${slug}"`,
    "---",
    "",
    data.body || "",
  ];
  return lines.join("\n");
}

function generateSlug(data) {
  const parts = [data.surname, data.givenName, data.patronymic].filter(Boolean);
  return parts
    .join("-")
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function buildCookie(name, value, { maxAge, path, url }) {
  const secure = url.protocol === "http:" ? "" : "; Secure";
  return `${name}=${value}; HttpOnly${secure}; SameSite=Lax; Path=${path}; Max-Age=${maxAge}`;
}