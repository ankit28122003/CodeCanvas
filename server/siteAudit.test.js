const test = require("node:test");
const assert = require("node:assert/strict");
const { extractPageSignals, isPublicIp, normalizeAuditUrl } = require("./siteAudit");

test("allows public addresses and rejects private or reserved ranges", () => {
  assert.equal(isPublicIp("8.8.8.8"), true);
  assert.equal(isPublicIp("2606:4700:4700::1111"), true);
  for (const address of ["127.0.0.1", "10.1.2.3", "172.20.1.2", "192.168.1.1", "169.254.10.2", "224.0.0.1", "::1", "fe80::1", "fd00::1", "2001::1", "2001:db8::1", "2002::1", "3fff::1"]) {
    assert.equal(isPublicIp(address), false, `${address} should not be public`);
  }
});

test("accepts only standard public HTTP(S) URL shapes", () => {
  assert.equal(normalizeAuditUrl("https://example.com/about").pathname, "/about");
  assert.equal(normalizeAuditUrl("http://8.8.8.8").protocol, "http:");
  for (const url of [
    "file:///etc/passwd",
    "http://localhost",
    "http://service.internal",
    "http://127.0.0.1",
    "http://192.168.0.10",
    "http://example.com:8080",
    "https://user:pass@example.com"
  ]) {
    assert.throws(() => normalizeAuditUrl(url), undefined, url);
  }
});

test("extracts basic page quality signals from HTML", () => {
  const signals = extractPageSignals(`
    <html><head><title>Studio &amp; Company</title>
      <meta name="description" content="A carefully written page description.">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <meta property="og:title" content="Studio">
      <meta property="og:image" content="/share.jpg">
      <link rel="canonical" href="https://example.com/">
    </head><body><h1>Welcome</h1><img src="/a.jpg" alt="A project"></body></html>
  `);
  assert.equal(signals.title, "Studio & Company");
  assert.equal(signals.viewport.includes("width=device-width"), true);
  assert.equal(signals.h1Count, 1);
  assert.equal(signals.imageCount, 1);
  assert.equal(signals.imagesWithAlt, 1);
  assert.equal(signals.ogImage, "/share.jpg");
  assert.equal(signals.canonical, "https://example.com/");
});

test("replaces invalid numeric HTML entities without throwing", () => {
  const signals = extractPageSignals("<title>Bad entity: &#99999999999;</title>");
  assert.equal(signals.title, "Bad entity: \uFFFD");
});
