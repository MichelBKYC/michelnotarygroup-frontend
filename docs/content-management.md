# Content management implementation

Status: foundation only; not approved for deployment.

## Human setup gate
Record existing Pages/Workers project, production branch, build command, output directory, domains, preview visibility, SMTP runtime and environment variable names (never values). Do not change production yet.

## Architecture
Separate Access-protected admin and staging hostnames. Private R2 storage for production, staging and administrative history. Public catalog read endpoint returns only published content. Administrative endpoints verify Access JWT signature, issuer, audience, expiration and authorized identity. Reject cross-origin writes. Disable or protect alternate URLs.

## Content
Initial catalog extracted from both existing Vue pages. Preserve separate home and detail descriptions, stable IDs, icon mappings and existing pricing. Statutory fee remains separate. Contact modal and server validation must use stable IDs and the same published catalog; preserve Other and legal-advice exclusion. Update SEO pricing. Do not silently fall back to outdated prices on production errors.

## Release design
Immutable snapshots, conditional writes, revision IDs, verified actor, timestamps and checksum. Stage exact revision, approve exact checksum, promote via conditional pointer update. Serialize release operations or use optimistic concurrency with a single authoritative manifest. Rollback creates a new audited release. Staging enquiries must not reach production recipients.

## Remaining work
Implement schema tests, catalog integration, admin UI, Worker authorization and release APIs, R2 bindings, staging and production build settings, browser and security tests. Confirm Cloudflare deployment type before wiring runtime or automatic deployments. No secrets in GitHub. No deployment workflows enabled yet.
