# Journal search and scholarly publication release contract

Canonical site: https://journal.thedabcorner.site/

## Editorial boundaries

The site publishes both editorial writing and research. Only manuscripts explicitly eligible for scholarly discovery, with a current, verified, text-searchable PDF and matching full author abstract, receive citation metadata, ScholarlyArticle structured data and sitemap inclusion. Draft manuscripts are readable but noindex; archived draft PDFs carry X-Robots-Tag: noindex. Do not remove these safeguards by changing metadata alone. Do not invent DOIs, ISSNs, publication dates, affiliations, or peer-review status.

## Release gates

1. Update the paper registry and author content.
2. Run bun run build to prepare the manuscript renderer.
3. For an eligible manuscript whose source changed, regenerate the verified publication PDF via bun run generate:scholar:pdf (see script options). Rebuild.
4. Run bun run audit:scholar:http, bun run audit:scholar:visual, and bun run audit:seo:edge. The edge audit uses the pinned Wrangler local runtime, not Vite's SPA fallback. All intended public manuscripts must pass.
5. Commit the matching PDF manifest, abstract and PDF assets with the manuscript source. Deploy through the Cloudflare production workflow or bun run deploy:cloudflare, then run bun scripts/seo-edge-audit.mjs --live.

Generated sitemap and redirects come from the editorial registry. Each canonical HTML route must serve HTTP 200, have one self-canonical URL and a unique title, and remain accessible without JavaScript. Known URL aliases permanently redirect; unknown paths return 404. Keep valid redirects within Cloudflare's static redirect limit.

## Google Search Console

Use an authenticated owner account to verify the URL-prefix property https://journal.thedabcorner.site/ or an already verified parent domain property covering this hostname. Submit https://journal.thedabcorner.site/sitemap.xml. Inspect the homepage, research index and each eligible paper's HTML URL. Use Google's live test to confirm crawling is permitted; request indexing for key new or changed URLs. Do not use the Google Indexing API for ordinary articles.

## Google Scholar

See https://scholar.google.com/intl/en/scholar/inclusion.html for Google's publisher and author guidance. Search for each exact manuscript title in Scholar to verify inclusion independently of ordinary Search. The sitemap and Search Console submission facilitate discovery but do not enroll a publication in Scholar. Preserve stable paper URLs, visible abstracts, direct PDFs, and accurate bibliographic metadata; check author/title extraction and citation grouping after inclusion. Use Scholar's inclusion troubleshooting guidance if qualifying papers remain absent. No indexing timeline or inclusion is guaranteed.

Cloudflare verified-crawler access must remain unobstructed. The HTTP acceptance probe sends a crawler-like user agent, but this cannot establish actual Googlebot identity or prove Google's network can crawl the site. Use live inspection and security-event evidence before changing security settings. Never bypass security based solely on an asserted user agent.
