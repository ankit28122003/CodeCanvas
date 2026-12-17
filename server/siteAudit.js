const dns = require("node:dns").promises;
const http = require("node:http");
const https = require("node:https");
const net = require("node:net");
const { URL } = require("node:url");

const blockedIPv4 = new net.BlockList();
[
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8],
  ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.0.2.0", 24],
  ["192.88.99.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["198.51.100.0", 24],
  ["203.0.113.0", 24], ["224.0.0.0", 4], ["240.0.0.0", 4]
].forEach(([address, prefix]) => blockedIPv4.addSubnet(address, prefix, "ipv4"));

const globalIPv6 = new net.BlockList();
globalIPv6.addSubnet("2000::", 3, "ipv6");
const blockedIPv6 = new net.BlockList();
blockedIPv6.addSubnet("2001::", 23, "ipv6");
blockedIPv6.addSubnet("2001:db8::", 32, "ipv6");
blockedIPv6.addSubnet("2002::", 16, "ipv6");
blockedIPv6.addSubnet("3fff::", 20, "ipv6");
const MAX_HTML_BYTES = 1_500_000;
const MAX_TEXT_BYTES = 64_000;

function auditError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function isPublicIp(address) {
  const family = net.isIP(address);
  if (family === 4) return !blockedIPv4.check(address, "ipv4");
  if (family === 6) return globalIPv6.check(address, "ipv6") && !blockedIPv6.check(address, "ipv6");
  return false;
}

function normalizeAuditUrl(input) {
  if (typeof input !== "string" || input.length > 2048) throw auditError("Enter a valid website URL.");
  let url;
  try {
    url = new URL(input.trim());
  } catch {
    throw auditError("Enter a complete website address, such as https://example.com.");
  }
  if (!["http:", "https:"].includes(url.protocol)) throw auditError("Only public HTTP and HTTPS websites can be checked.");
  if (url.username || url.password) throw auditError("Website URLs cannot include a username or password.");
  if (url.port && !((url.protocol === "http:" && url.port === "80") || (url.protocol === "https:" && url.port === "443"))) {
    throw auditError("For safety, the audit only checks standard web ports.");
  }
  const hostname = url.hostname.replace(/^\[|\]$/g, "").replace(/\.$/, "").toLowerCase();
  if (!hostname || ["localhost", "localhost.localdomain"].includes(hostname) ||
      [".local", ".internal", ".test", ".example", ".invalid"].some(suffix => hostname.endsWith(suffix))) {
    throw auditError("Enter a publicly reachable website, not a local or reserved hostname.");
  }
  if (net.isIP(hostname) && !isPublicIp(hostname)) throw auditError("Private and reserved IP addresses cannot be audited.");
  url.hash = "";
  return url;
}

async function resolvePublicAddresses(hostname) {
  const literal = hostname.replace(/^\[|\]$/g, "");
  const addresses = net.isIP(literal)
    ? [{ address: literal, family: net.isIP(literal) }]
    : await dns.lookup(literal, { all: true, verbatim: true });
  if (!addresses.length || addresses.some(({ address }) => !isPublicIp(address))) {
    throw auditError("This hostname does not resolve exclusively to public internet addresses.");
  }
  return addresses;
}

function requestText(url, addresses, maxBytes) {
  const transport = url.protocol === "https:" ? https : http;
  const startedAt = Date.now();
  return new Promise((resolve, reject) => {
    const request = transport.request(url, {
      method: "GET",
      agent: false,
      maxHeaderSize: 16_384,
      headers: {
        "User-Agent": "CodeCanvas-Site-Audit/1.0 (+public-page quality check)",
        Accept: "text/html,text/plain,application/xml;q=0.9,*/*;q=0.1",
        "Accept-Encoding": "identity"
      },
      lookup: (hostname, options, callback) => {
        if (typeof options === "function") {
          callback = options;
          options = {};
        }
        const selected = addresses[0];
        if (options?.all) callback(null, [selected]);
        else callback(null, selected.address, selected.family);
      }
    }, response => {
      const status = response.statusCode || 0;
      const location = response.headers.location || "";
      const declaredLength = Number(response.headers["content-length"] || 0);
      if (declaredLength > maxBytes) {
        response.resume();
        reject(new Error("The page is larger than the safe audit limit."));
        return;
      }
      const chunks = [];
      let bytes = 0;
      response.on("data", chunk => {
        bytes += chunk.length;
        if (bytes > maxBytes) {
          request.destroy(new Error("The page is larger than the safe audit limit."));
          return;
        }
        chunks.push(chunk);
      });
      response.on("end", () => resolve({
        status,
        location,
        headers: response.headers,
        body: Buffer.concat(chunks).toString("utf8"),
        bytes,
        durationMs: Date.now() - startedAt
      }));
      response.on("error", reject);
    });
    request.setTimeout(8000, () => request.destroy(new Error("The website took too long to respond.")));
    request.on("error", reject);
    request.end();
  });
}

async function safeFetch(input, maxBytes = MAX_HTML_BYTES) {
  let url = normalizeAuditUrl(input);
  for (let redirects = 0; redirects <= 3; redirects += 1) {
    const addresses = await resolvePublicAddresses(url.hostname);
    const response = await requestText(url, addresses, maxBytes);
    if (![301, 302, 303, 307, 308].includes(response.status) || !response.location) {
      return { ...response, url: url.toString(), redirected: redirects > 0 };
    }
    if (redirects === 3) throw auditError("The website redirected too many times.", 422);
    url = normalizeAuditUrl(new URL(response.location, url).toString());
  }
  throw auditError("The website could not be reached safely.", 422);
}

function decodeHtml(value) {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_, code) => decodeCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => decodeCodePoint(parseInt(code, 16)))
    .replace(/\s+/g, " ")
    .trim();
}

function decodeCodePoint(code) {
  return Number.isInteger(code) && code >= 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff)
    ? String.fromCodePoint(code)
    : "\uFFFD";
}

function getAttribute(tag, name) {
  const match = tag.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  return match ? (match[1] ?? match[2] ?? match[3] ?? "").trim() : "";
}

function extractPageSignals(html) {
  const titleMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/i);
  const metaTags = [...html.matchAll(/<meta\b[^>]*>/gi)].map(([tag]) => tag);
  const metaContent = (name, attribute = "name") => {
    const tag = metaTags.find(item => getAttribute(item, attribute).toLowerCase() === name.toLowerCase());
    return tag ? getAttribute(tag, "content") : "";
  };
  const links = [...html.matchAll(/<link\b[^>]*>/gi)].map(([tag]) => tag);
  const canonical = links.find(tag => getAttribute(tag, "rel").toLowerCase().split(/\s+/).includes("canonical"));
  const images = [...html.matchAll(/<img\b[^>]*>/gi)].map(([tag]) => tag);
  const imagesWithAlt = images.filter(tag => /(?:^|\s)alt\s*=/i.test(tag));
  const h1Count = [...html.matchAll(/<h1\b/gi)].length;
  return {
    title: titleMatch ? decodeHtml(titleMatch[1]) : "",
    description: decodeHtml(metaContent("description")),
    viewport: metaContent("viewport").toLowerCase(),
    canonical: canonical ? getAttribute(canonical, "href") : "",
    h1Count,
    imageCount: images.length,
    imagesWithAlt: imagesWithAlt.length,
    ogTitle: metaContent("og:title", "property"),
    ogImage: metaContent("og:image", "property")
  };
}

function makeCheck(id, category, label, status, detail, recommendation, weight = 1) {
  return { id, category, label, status, detail, recommendation, weight };
}

async function runSiteAudit(input) {
  const page = await safeFetch(input);
  const signals = extractPageSignals(page.body);
  const contentType = String(page.headers["content-type"] || "").toLowerCase();
  if (contentType && !/(text\/html|application\/xhtml\+xml)/.test(contentType)) {
    throw auditError("That URL did not return an HTML page. Try the website’s homepage.", 422);
  }

  const origin = new URL(page.url).origin;
  const robots = await safeFetch(new URL("/robots.txt", origin).toString(), MAX_TEXT_BYTES).catch(() => null);
  let sitemapUrl = new URL("/sitemap.xml", origin);
  const sitemapHint = robots?.body.match(/^Sitemap:\s*(\S+)/im)?.[1];
  if (sitemapHint) {
    try {
      const hintedUrl = normalizeAuditUrl(new URL(sitemapHint, origin).toString());
      if (hintedUrl.origin === origin) sitemapUrl = hintedUrl;
    } catch {
      sitemapUrl = new URL("/sitemap.xml", origin);
    }
  }
  const sitemap = await safeFetch(sitemapUrl.toString(), MAX_TEXT_BYTES).catch(() => null);
  const httpsPage = new URL(page.url).protocol === "https:";
  const statusGood = page.status >= 200 && page.status < 300;
  const titleLength = signals.title.length;
  const descriptionLength = signals.description.length;
  const imageRatio = signals.imageCount ? signals.imagesWithAlt / signals.imageCount : 1;
  const sizeKb = Math.max(page.bytes, Number(page.headers["content-length"] || 0)) / 1024;
  const checks = [
    makeCheck("availability", "Reliability", "Page response", statusGood ? "good" : "poor",
      `The page responded with HTTP ${page.status}.`, statusGood ? "Keep the page and its links monitored." : "Check the server response and any recent deployment.", 2),
    makeCheck("https", "Security", "HTTPS connection", httpsPage ? "good" : "poor",
      httpsPage ? "The page is served over HTTPS." : "The page is using plain HTTP.",
      httpsPage ? "Keep your TLS certificate renewed." : "Enable HTTPS and redirect HTTP traffic to the secure version.", 2),
    makeCheck("title", "Search basics", "Page title", titleLength >= 10 && titleLength <= 60 ? "good" : titleLength ? "warning" : "poor",
      titleLength ? `Found a ${titleLength}-character title.` : "No page title was found.",
      "Add a clear, unique title that describes this page in around 50–60 characters.", 1),
    makeCheck("description", "Search basics", "Meta description", descriptionLength >= 50 && descriptionLength <= 160 ? "good" : descriptionLength ? "warning" : "poor",
      descriptionLength ? `Found a ${descriptionLength}-character description.` : "No meta description was found.",
      "Write a concise page summary, ideally around 120–160 characters.", 1),
    makeCheck("viewport", "Mobile", "Mobile viewport", signals.viewport.includes("width=device-width") ? "good" : "poor",
      signals.viewport ? "A viewport declaration is present." : "No viewport declaration was found.",
      "Add a responsive viewport meta tag so the page can scale correctly on phones.", 1),
    makeCheck("headings", "Accessibility", "Main heading", signals.h1Count === 1 ? "good" : signals.h1Count === 0 ? "poor" : "warning",
      `Found ${signals.h1Count} H1 headings.`,
      "Use one descriptive H1 for the page’s main topic, followed by a logical heading hierarchy.", 1),
    makeCheck("image-alt", "Accessibility", "Image descriptions", imageRatio === 1 ? "good" : imageRatio >= 0.75 ? "warning" : "poor",
      signals.imageCount ? `${signals.imagesWithAlt} of ${signals.imageCount} images include an alt attribute.` : "No inline images were found.",
      "Give meaningful images concise alt text; use empty alt text for purely decorative images.", 1),
    makeCheck("canonical", "Search basics", "Canonical URL", signals.canonical ? "good" : "warning",
      signals.canonical ? "A canonical link is present." : "No canonical link was found.",
      "Add a canonical URL when pages can be reached through multiple URLs.", 1),
    makeCheck("social", "Sharing", "Social preview metadata", signals.ogTitle && signals.ogImage ? "good" : "warning",
      signals.ogTitle && signals.ogImage ? "Open Graph title and image are present." : "A social title or preview image is missing.",
      "Add Open Graph title, description and image metadata for cleaner link previews.", 1),
    makeCheck("robots", "Search basics", "Robots.txt", robots && robots.status >= 200 && robots.status < 300 ? "good" : "warning",
      robots && robots.status >= 200 && robots.status < 300 ? "A robots.txt file is reachable." : "No reachable robots.txt file was found.",
      "Publish a robots.txt file that clearly communicates crawl preferences.", 1),
    makeCheck("sitemap", "Search basics", "XML sitemap", sitemap && sitemap.status >= 200 && sitemap.status < 300 ? "good" : "warning",
      sitemap && sitemap.status >= 200 && sitemap.status < 300 ? "An XML sitemap is reachable." : "No sitemap was found at the standard or declared location.",
      "Publish a sitemap.xml and reference it from robots.txt.", 1),
    makeCheck("response-time", "Performance", "Initial response time", page.durationMs < 1500 ? "good" : page.durationMs < 3000 ? "warning" : "poor",
      `The first response took ${page.durationMs} ms.`,
      "Review hosting, caching and server work if the initial response is slow.", 2),
    makeCheck("page-size", "Performance", "HTML transfer size", sizeKb < 500 ? "good" : sizeKb < 1000 ? "warning" : "poor",
      `The HTML response is approximately ${Math.round(sizeKb)} KB.`,
      "Reduce unnecessary markup and avoid embedding large data directly in the page.", 1)
  ];
  const possible = checks.reduce((sum, check) => sum + check.weight, 0);
  const earned = checks.reduce((sum, check) => sum + check.weight * (check.status === "good" ? 1 : check.status === "warning" ? 0.5 : 0), 0);
  const score = Math.round((earned / possible) * 100);
  return {
    url: page.url,
    checkedAt: new Date().toISOString(),
    score,
    summary: score >= 85 ? "A strong foundation. A few refinements could make it even better." : score >= 60 ? "There are some clear opportunities to improve this page." : "This page would benefit from a few important technical improvements.",
    checks: checks.map(({ weight, ...check }) => check)
  };
}

module.exports = { extractPageSignals, isPublicIp, normalizeAuditUrl, runSiteAudit };
