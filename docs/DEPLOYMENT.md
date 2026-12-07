# Release checklist

1. Install from the lockfile with Node 24 and `npm ci`. Run `npm run check`, `npm run audit:deps` and `npm run test:browser`. Inspect unexpected dependency or generated bundle changes. The audit is a snapshot, not a certification.
2. On Netlify, choose the repository and deployment branch; the included configuration builds and publishes only `dist/`. For another static host, configure equivalent response headers, HTTPS and HTTP-to-HTTPS redirects.
3. Visit the actual deployment on a phone or narrow viewport and a desktop. Test locale, search, filter, saving across reload, and the public report link. Check tab navigation, reduced-motion needs, and a screen reader before public release.
4. On the actual HTTPS domain (not Vite preview), inspect the response with `curl -I https://your-deployment.example/`. Confirm a strict same-origin script/style policy, `frame-ancestors 'none'`, HSTS, `nosniff`, and Referrer-Policy: no-referrer. Confirm no unexpected fetches in browser Network tools. Verify HTML and bundles aren’t served with stale caching after publishing.
5. Protect the GitHub default branch with review and a required CI check. Enable secret scanning/private vulnerability reporting if supported. Review dependency updates, do not enable publishing from pull requests, and keep repo/hosting accounts protected with multi-factor authentication.
6. Revert the site to its previous approved deployment if headers or core workflows regress. Never ask the public to use a development server.

Local testing does not verify the owner’s production DNS, TLS, host account security, third-party portals’ availability, or formal accessibility compliance.
