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
  const bucket = env.R2_BUCKET;
  const objectKey = "pid-pokrovom-vichnosti.pdf";

  const object = await bucket.get(objectKey);

  if (!object) {
    return new Response(JSON.stringify({ error: "PDF not found in R2" }), {
      status: 404,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const headers = new Headers(corsHeaders);
  headers.set("Content-Type", "application/pdf");
  headers.set("Content-Disposition", `attachment; filename="pid-pokrovom-vichnosti.pdf"`);
  headers.set("Content-Length", object.size.toString());
  headers.set("Accept-Ranges", "bytes");
  headers.set("Cache-Control", "public, max-age=3600");

  // Handle Range requests for large file support
  const rangeHeader = request.headers.get("Range");
  if (rangeHeader) {
    return handleRangeRequest(object, rangeHeader, headers);
  }

  return new Response(object.body, { headers });
}

async function handleStream(request, env, corsHeaders) {
  // For inline viewing/streaming
  const bucket = env.R2_BUCKET;
  const objectKey = "pid-pokrovom-vichnosti.pdf";

  const object = await bucket.get(objectKey);

  if (!object) {
    return new Response(JSON.stringify({ error: "PDF not found in R2" }), {
      status: 404,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const headers = new Headers(corsHeaders);
  headers.set("Content-Type", "application/pdf");
  headers.set("Content-Disposition", 'inline; filename="pid-pokrovom-vichnosti.pdf"');
  headers.set("Content-Length", object.size.toString());
  headers.set("Accept-Ranges", "bytes");
  headers.set("Cache-Control", "public, max-age=3600");

  const rangeHeader = request.headers.get("Range");
  if (rangeHeader) {
    return handleRangeRequest(object, rangeHeader, headers);
  }

  return new Response(object.body, { headers });
}

async function handleRangeRequest(object, rangeHeader, headers) {
  const match = rangeHeader.match(/bytes=(\d+)-(\d*)/);
  if (!match) {
    return new Response("Invalid Range", { status: 400, headers });
  }

  const start = parseInt(match[1], 10);
  const end = match[2] ? parseInt(match[2], 10) : object.size - 1;

  if (start >= object.size || end >= object.size || start > end) {
    headers.set("Content-Range", `bytes */${object.size}`);
    return new Response(null, { status: 416, headers });
  }

  const chunkSize = end - start + 1;
  headers.set("Content-Range", `bytes ${start}-${end}/${object.size}`);
  headers.set("Content-Length", chunkSize.toString());
  headers.set("Accept-Ranges", "bytes");

  // R2 supports range reads via the Range header on get()
  const rangeObject = await object.bucket.get(object.key, {
    range: [start, end],
  });

  if (!rangeObject) {
    return new Response("Range not satisfiable", { status: 416, headers });
  }

  return new Response(rangeObject.body, { status: 206, headers });
}