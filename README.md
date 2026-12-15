# WUSAQuote

A Cloudflare Worker for contractor estimates, customer approvals and sales follow-up.

## Deployment

- Install the locked dependencies with `npm ci`. Check the entry point with `npm run build`.
- Use the Worker name `wusaquote-wellmaxusa` and database `wusaquote-db`. Use `wusaquote-sandbox` and `wusaquote-sandbox-db` for isolated tests. Prefix all additional resources with `wusaquote-`.
- Explicitly select Eastern North America (`enam`) for D1 and any future R2 buckets. Never choose automatic or western placement. An eastern location hint does not guarantee physical residency. Stop if placement requirements cannot be met. No R2 or KV binding is required by this release.
- Create D1 using `npx wrangler d1 create wusaquote-db --location=enam`. Replace the placeholder database ID in wrangler.toml. Apply setup.sql to the matching empty database. Keep the DB binding and keep_names setting.
- Check the public URL and support address. Test packaging with `npx wrangler deploy --dry-run` before deployment.
- Billing is off. Configure sandbox credentials only as Worker secrets. Never commit credentials. Validate Stripe Checkout, renewal, extension, cancellation and refunds in a separate sandbox before any live configuration.
- Email routing is optional and disabled by default. Review customer consent, retention, support and refund terms before onboarding customers.
