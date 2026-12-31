/**
 * Takes every page down, admin and login included: set SITE_DOWN=true in the hosting settings. Meant for the
 * dev site between updates. Remove it (or set it to anything else) to open the site again.
 */
export const siteDown = () => process.env.SITE_DOWN?.trim().toLowerCase() === "true";

const PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Site temporarily down</title>
</head>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;font-family:system-ui,sans-serif;color:#172033;background:#fff;text-align:center">
<main style="padding:24px"><h1 style="font-size:28px;margin:0 0 8px">Site temporarily down</h1><p style="margin:0">Please come back later.</p></main>
</body>
</html>`;

/** 503 tells browsers and search engines that this is temporary */
export const siteDownResponse = () =>
  new Response(PAGE, {
    status: 503,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Retry-After": "86400" },
  });
