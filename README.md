# EMIwise — EMI Calculator with Prepayments

A responsive, browser-based loan planning calculator with lump-sum and recurring extra payments, amortization visualisation, CSV/PDF exports, shareable scenarios and educational content.

## Features

- Reducing-balance EMI estimate with INR, USD, EUR and GBP display.
- Lump-sum prepayments with tenure-reduction or EMI-reduction scenarios.
- Recurring monthly or yearly extra payments.
- Loan amount, interest rate and tenure sliders.
- Shareable links that encode calculator assumptions in the URL.
- Monthly/yearly amortization schedule, CSV export and on-demand PDF report.
- Manual light/dark theme toggle.
- About, privacy policy and educational EMI guide/FAQ pages.
- Static hosting: no application server or database required.

## Run locally

```bash
python3 -m http.server 8000
# Open http://localhost:8000
```

The PDF export expects the jsPDF and AutoTable browser distributions under `vendor/`. Add the licensed vendor files before testing PDF generation in a local browser. Do not commit third-party files unless their licence and redistribution terms permit it.

## CI/CD and deployment

The GitHub Actions workflow at `.github/workflows/ci-cd.yml` runs JavaScript syntax checks and static site validation on pull requests and pushes. A push to `main` deploys the static site to Cloudflare Pages.

1. Create a Cloudflare Pages project and note its project name and account ID.
2. Push this repository to GitHub with the default branch named `main`.
3. In GitHub repository **Settings → Secrets and variables → Actions**, add:
   - `CLOUDFLARE_API_TOKEN` — token with permission to deploy to Cloudflare Pages.
   - `CLOUDFLARE_ACCOUNT_ID` — your Cloudflare account ID.
   - Repository variable `CF_PAGES_PROJECT` — your Pages project name.
4. Push to `main`. The workflow validates the site and deploys only if validation passes.
5. Attach your custom domain in Cloudflare Pages and verify HTTPS.

## Production checklist

- Replace `YOUR-DOMAIN` in `robots.txt` and `sitemap.xml` with your real domain.
- Add a real publisher/contact identity to `privacy.html`; verify the wording against your actual hosting, analytics and advertising configuration.
- Replace the placeholder `ads.txt` line with the exact line supplied by your ad network. Do not publish the sample line.
- Configure a consent-management platform before personalised advertising where legally required.
- Add the required jsPDF vendor assets if PDF export is part of the production release.
- Test mobile layout, keyboard navigation, screen-reader labels, URL sharing, CSV output and all prepayment scenarios.
- Add a real uptime monitor and performance checks after deployment. Do not claim monitoring is active until configured.

## Architecture

```text
Developer workstation
       |
       v
     Git
       |
       v
    GitHub
       |
       v
 GitHub Actions
  |            |
  v            v
Syntax +     Static site
site checks   validation
  |            |
  +-----+------+
        |
        v
 Cloudflare Pages
        |
        v
 Custom domain + HTTPS
        |
        v
   Website visitors
```

## Calculation assumptions

Monthly interest is annual rate / 12 / 100 on the outstanding reducing balance. Extra payments are applied immediately after the selected month's EMI. The model assumes a constant interest rate and does not include lender fees, taxes, rate resets, insurance or payment-date variations. Results are estimates; verify actual figures with the lender.

## Resume description

**EMIwise — Static FinTech Calculator | DevOps & Cloud Deployment**
- Built a responsive loan calculator supporting amortization, lump-sum and recurring prepayments, scenario sharing and CSV/PDF exports.
- Implemented GitHub Actions CI/CD with syntax and site-structure validation, followed by automated deployment to Cloudflare Pages.
- Configured static-site security headers, SEO resources and multi-page educational content; documented custom-domain and HTTPS release steps.

Only list the CI/CD deployment, security configuration and monitoring as completed after you have run and verified them in your own GitHub and Cloudflare accounts.
