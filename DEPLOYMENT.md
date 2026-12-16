# Deployment runbook

## First deployment

1. Create a Cloudflare Pages project (connect later through GitHub Actions or use a temporary direct deployment).
2. Add GitHub Actions secrets and variable described in README.md.
3. Push to `main`; confirm the `validate` job passes before the `deploy` job runs.
4. In Cloudflare Pages, attach your domain and wait for DNS/SSL provisioning.
5. Replace the placeholder domain in `robots.txt` and `sitemap.xml`, then redeploy.

## Smoke tests after deployment

- Open `/`, `/guide.html`, `/about.html`, and `/privacy.html`.
- Test calculation with zero interest, a normal fixed rate, and maximum supported tenure.
- Test lump-sum and recurring monthly/yearly prepayments.
- Copy a share link and open it in a private browser window.
- Export CSV and verify totals against the displayed schedule.
- Verify PDF export only after the `vendor/` libraries have been added.
- Inspect response headers for `X-Content-Type-Options`, `Referrer-Policy` and `X-Frame-Options`.
- Run an external uptime check and document the monitor URL once configured.
