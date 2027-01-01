# Preview safety gate

Production domains: michelnotary.com and www.michelnotary.com. Existing production Worker uses npm run build and npx wrangler deploy; nonproduction builds currently use npx wrangler versions upload. Preview URLs are publicly reachable until protected or disabled. Do not enable blanket Access on the production Worker. Disable preview URLs temporarily if preview-only Access cannot be configured. Do not switch to the irreversible new preview model until isolated settings and generated Wrangler configuration are verified.

Preview base APP_ENV=preview is configured in dashboard. Do not import SMTP_PASS. The branch adds a canonical-host email guard; verify the actual Cloudflare runtime request URL and binding behavior in staging before merging. Existing alternate production workers.dev URL will no longer accept enquiries with this guard. No deployment configuration changes yet.

Run node --test tests/catalog.test.mjs and npm run build before approval. Catalog validator is not yet wired into the website or an API. No administrative endpoints exposed by this commit.
