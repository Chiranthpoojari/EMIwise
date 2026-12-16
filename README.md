# EMIwise — EMI Calculator with Prepayments

A browser-based loan calculator for estimating monthly repayments, exploring prepayment scenarios and reviewing loan amortization. Built as a static web application, with automated validation and deployment to Cloudflare Pages through GitHub Actions.

## Features

- EMI calculation using the reducing-balance method.
- Currency display for INR, USD, EUR and GBP.
- Lump-sum prepayments with options to reduce loan tenure or monthly EMI.
- Recurring monthly and yearly additional payments.
- Synchronized input fields and sliders for loan amount, interest rate and tenure.
- Shareable calculation scenarios encoded in the URL.
- Monthly and yearly amortization schedules.
- CSV export and on-demand PDF reports.
- Manual light and dark themes.
- Supporting About, Privacy Policy and EMI Guide pages.
- Static deployment with no application server or database.

## Technology

- **Frontend:** HTML, CSS, JavaScript
- **Version control:** Git and GitHub
- **CI/CD:** GitHub Actions
- **Hosting:** Cloudflare Pages
- **Validation:** Node.js scripts
- **Reporting:** CSV export and jsPDF integration

## Run locally

No build step or package installation is required to serve the static application.

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000` in your browser.

For PDF export, place the required jsPDF and AutoTable browser distributions in the `vendor/` directory. Confirm their licences and redistribution terms before including them in the repository.

## Architecture

### Deployment architecture

```mermaid
flowchart TD
    A[Developer Workstation] --> B[Git Commit]
    B --> C[GitHub Repository]
    C --> D[GitHub Actions]
    D --> E[JavaScript Syntax Checks]
    E --> F[Static Site Validation]
    F --> G{Validation Passed?}
    G -->|No| H[Pipeline Fails]
    G -->|Yes| I[Wrangler CLI]
    I --> J[Cloudflare Pages]
    J --> K[Cloudflare Edge Network]
    K --> L[Custom Domain and HTTPS]
    L --> M[Website Visitors]
```

The application is served as static files. GitHub Actions handles repository validation and deployment; Cloudflare Pages handles hosting and content delivery.

### CI/CD workflow

```mermaid
flowchart TD
    A[Pull Request or Push] --> B[Checkout Repository]
    B --> C[Set Up Node.js]
    C --> D[Run JavaScript Syntax Checks]
    D --> E[Run Static Site Validation]
    E --> F{Validation Successful?}
    F -->|No| G[Fail Workflow]
    F -->|Yes| H{Push to main?}
    H -->|No| I[Validation Complete]
    H -->|Yes| J[Deploy to Cloudflare Pages]
    J --> K[Deployment Complete]
```

The workflow validates pull requests and pushes. Deployment runs only for pushes to `main`, after the validation steps pass.

## CI/CD configuration

The workflow is maintained at:

```text
.github/workflows/ci-cd.yml
```

It uses GitHub Actions and Wrangler CLI to deploy the static site to Cloudflare Pages.

Configure the following values under **GitHub → Repository Settings → Secrets and variables → Actions**.

| Name | Type | Purpose |
|---|---|---|
| `CLOUDFLARE_API_TOKEN` | Secret | Cloudflare deployment authentication |
| `CLOUDFLARE_ACCOUNT_ID` | Secret | Cloudflare account identifier |
| `CF_PAGES_PROJECT` | Variable | Cloudflare Pages project name |

The API token should have only the permissions required for the Pages deployment.

### Deployment procedure

1. Create a Cloudflare Pages project.
2. Push the application to a GitHub repository with `main` as the deployment branch.
3. Configure the required GitHub secrets and repository variable.
4. Push a commit to `main`.
5. Check the GitHub Actions run and confirm that validation passes.
6. Confirm that the deployment completes successfully.
7. Configure the custom domain in Cloudflare Pages and verify HTTPS.

### Release verification

After deployment, verify:

- The Pages deployment reports success.
- The production URL loads correctly.
- All application pages and static assets return successfully.
- Calculator inputs, prepayments and amortization results work.
- CSV export and PDF generation work.
- Shareable URLs restore the expected calculation.
- The custom domain and HTTPS certificate work as expected.

### Rollback

For a deployment that introduces a regression:

1. Identify the commit associated with the faulty release.
2. Revert the commit in Git.
3. Push the revert to `main`.
4. Confirm that GitHub Actions validates and deploys the reverted version.
5. Recheck the production URL and calculator behaviour.

## Repository structure

```text
emiwise/
├── .github/
│   └── workflows/
│       └── ci-cd.yml
├── scripts/
│   ├── validate-site.mjs
│   └── test-calculation.mjs
├── vendor/
│   └── Third-party browser libraries
├── index.html
├── styles.css
├── app.js
├── pdf.js
├── about.html
├── privacy.html
├── guide.html
├── robots.txt
├── sitemap.xml
├── ads.txt
├── _headers
├── DEPLOYMENT.md
└── README.md
```

The `vendor/` directory is required only if the PDF export dependencies are included locally. Adjust this tree if the actual repository differs.

## Calculation assumptions

The calculator estimates repayments using a monthly reducing-balance model:

- Monthly interest rate = annual interest rate / 12 / 100.
- Interest is calculated on the outstanding principal.
- Extra payments are applied immediately after the selected month's EMI.
- The interest rate is assumed to remain constant throughout the loan.

The calculation does not account for lender-specific fees, taxes, insurance, rate resets or payment-date variations. Results are estimates and should be checked against the lender's repayment schedule.

## Production checklist

Before treating the deployment as production-ready:

- [ ] Replace `YOUR-DOMAIN` in `robots.txt` and `sitemap.xml`.
- [ ] Add a valid publisher/contact identity to `privacy.html`.
- [ ] Verify privacy disclosures against the actual hosting, analytics and advertising configuration.
- [ ] Replace the sample `ads.txt` content with the exact authorised advertising-network entry, or remove the placeholder.
- [ ] Add the required PDF vendor assets and test PDF generation.
- [ ] Test responsive layouts and keyboard accessibility.
- [ ] Verify calculation and prepayment scenarios.
- [ ] Test CSV export and shareable URLs.
- [ ] Configure uptime monitoring and performance checks if required.

Do not describe monitoring or production security controls as active until they have been configured and verified.

## Resume description

**EMIwise — Static FinTech Application | CI/CD and Cloud Deployment**

- Developed a responsive loan calculator with amortization schedules, lump-sum and recurring prepayments, shareable scenarios and CSV/PDF exports.
- Implemented a GitHub Actions pipeline for JavaScript syntax checks and static-site validation, with automated Cloudflare Pages deployment on pushes to `main`.
- Configured static hosting resources, documented deployment requirements and prepared a release-verification and rollback procedure.

Only claim successful cloud deployment and configured security controls after verifying them in your own GitHub and Cloudflare accounts.

## CI Validation

EMIwise uses GitHub Actions to validate JavaScript syntax,
website structure and EMI calculation scenarios.

Changes are reviewed through Pull Requests before merging
into the protected main branch.