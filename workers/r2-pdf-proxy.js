/**
 * Cloudflare Worker: R2 PDF Proxy
 * Serves the PDF from R2 with signed URLs and proper headers
 */

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;

    // CORS headers
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
      "Access-Control-Allow-Headers": "Range, Content-Type",
      "Access-Control-Expose-Headers": "Content-Length, Content-Range, Accept-Ranges",
      "Access-Control-Max-Age": "86400",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method Not Allowed", {
        status: 405,
        headers: { ...corsHeaders, "Allow": "GET, HEAD, OPTIONS" },
      });
    }

    try {
      if (path === "/api/pdf/download" || path === "/api/pdf/download/") {
        return handleDownload(request, env, corsHeaders);
      } else if (path.startsWith("/api/pdf/stream")) {
        return handleStream(request, env, corsHeaders);
      }

      return new Response("Not Found", { status: 404, headers: corsHeaders });
    } catch (error) {
      console.error("R2 PDF proxy error:", error);
      return new Response(JSON.stringify({ error: error.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
  },
};

async function handleDownload(request, env, corsHeaders) {
  return servePdf(request, env, corsHeaders, "attachment");
}

async function handleStream(request, env, corsHeaders) {
  return servePdf(request, env, corsHeaders, "inline");
}

async function servePdf(request, env, corsHeaders, disposition) {
  const bucket = env.R2_BUCKET;
  const objectKey = "pid-pokrovom-vichnosti.pdf";
  const isHead = request.method === "HEAD";
  const rangeHeader = request.headers.get("Range");

  const object = isHead || rangeHeader
    ? await bucket.head(objectKey)
    : await bucket.get(objectKey);

  if (!object) {
    return new Response(JSON.stringify({ error: "PDF not found in R2" }), {
      status: 404,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const headers = new Headers(corsHeaders);
  headers.set("Content-Type", "application/pdf");
  headers.set("Content-Disposition", `${disposition}; filename="${objectKey}"`);
  headers.set("Content-Length", object.size.toString());
  headers.set("Accept-Ranges", "bytes");
  headers.set("Cache-Control", "public, max-age=3600");

  if (rangeHeader) {
    return handleRangeRequest(env, object, rangeHeader, headers, isHead);
  }

  return new Response(isHead ? null : object.body, { headers });
}

async function handleRangeRequest(env, object, rangeHeader, headers, isHead) {
  const match = rangeHeader.match(/bytes=(\d+)-(\d*)/);
  if (!match) {
    headers.delete("Content-Length");
    return new Response("Invalid Range", { status: 400, headers });
  }

  const start = parseInt(match[1], 10);
  const end = match[2] ? parseInt(match[2], 10) : object.size - 1;

  if (start >= object.size || end >= object.size || start > end) {
    headers.delete("Content-Length");
    headers.set("Content-Range", `bytes */${object.size}`);
    return new Response(null, { status: 416, headers });
  }

  const chunkSize = end - start + 1;
  headers.set("Content-Range", `bytes ${start}-${end}/${object.size}`);
  headers.set("Content-Length", chunkSize.toString());
  headers.set("Accept-Ranges", "bytes");

  if (isHead) {
    return new Response(null, { status: 206, headers });
  }

  const rangeObject = await env.R2_BUCKET.get(object.key, {
    range: { offset: start, length: chunkSize },
  });

  if (!rangeObject) {
    headers.delete("Content-Length");
    headers.set("Content-Range", `bytes */${object.size}`);
    return new Response("Range not satisfiable", { status: 416, headers });
  }

  return new Response(rangeObject.body, { status: 206, headers });
}