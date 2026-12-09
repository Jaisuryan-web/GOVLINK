# GOVLINK

An independent, multilingual directory that helps people find official Indian government service portals. GovLink does not collect Aadhaar, OTPs or payment details, handle applications, or represent a government body.

## What the app does

- Browse 23 entries across bills, IDs and licences, certificates, welfare, and other services in English, Hindi, Tamil, Telugu, or Bengali.
- Search across translations and common abbreviations, and combine regional, category, and saved-service filters.
- See which destinations cover national or state services, which are official guidance, and which Tamil Nadu municipal payments exclude Chennai.
- Check the destination hostname before opening a service. The service provider may ask for an account; GovLink never does.
- Save links and language in this browser only. Searches and filters are not submitted anywhere. There is no sign-in, network API, database, analytics script, or third-party font.
- Report inaccurate or broken links in a **public** GitHub issue. Do not include any personal information.

## Develop and verify

Use Node.js 24 LTS and npm. Windows PowerShell users can use `npm.cmd` if `npm.ps1` is disabled.

```sh
npm ci
npm run dev        # http://127.0.0.1:8080/
npm run check      # lint, data and search tests, TypeScript, production build
npx playwright install chromium
npm run test:browser
npm run audit:deps
```

The browser suite runs both phone and desktop Chromium against the compiled site with production-style headers. If Chromium is installed separately, set `GOVLINK_BROWSER_PATH` to its executable. On a Linux CI host, use `npx playwright install --with-deps chromium`.

## Deploy

Netlify is configured to build with Node 24 and publish only `dist/`. Use a deployment preview from the reviewed branch first. When the release is approved, publish the production build with HTTPS and verify the headers on the real domain. Do not deploy the Vite dev server or upload the full repository. For any other static host, copy the rules in `public/_headers` to that host’s HTTP-header configuration; a plain static upload alone might not activate them. Vite preview is only for local verification.

Read the [deployment checklist](docs/DEPLOYMENT.md), the [directory maintenance guide](docs/DIRECTORY.md), and the [security policy](SECURITY.md) before releasing.

Created by Jai.

## V2 preview
See [V2 scope and setup](docs/V2.md). The citizen desk adds preparation guidance, local SafeCheck and catalogue-based assistance. Live AI is opt-in and disabled by default.
